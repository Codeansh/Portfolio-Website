export const vertex = /* glsl */ `
  // Place + hot, tilt, size + seed, for the shape being left (A) and the one being formed (B).
  attribute vec4 aPlaceA, aTiltA, aSizeA, aPlaceB, aTiltB, aSizeB;
  attribute vec3 aName; // place in the word the rows spell on arrival
  uniform int uFrom, uTo;
  uniform float uMix, uTime, uIntro, uActA, uActB, uAspect;
  uniform float uMelt; // 0 = spelling the word, 1 = part of the table
  uniform vec2 uName; // width of the word, size of a row in it
  uniform vec4 uFacing; // the camera's rotation
  uniform vec3 uMouse; // screen position, strength
  uniform vec3 uPulse; // screen position, seconds since it started
  uniform float uFinding, uLit[RUNS]; // someone is searching; which runs of rows match
  varying vec3 vNormal, vLocal, vSize, vView;
  varying vec4 vTurn;
  varying float vHot, vSeed, vDepth;

  vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  vec4 spin(vec3 axis, float a) { return vec4(axis * sin(a * 0.5), cos(a * 0.5)); }
  vec4 join(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  // Where a row is in one shape. "act" runs 0 to 1 as that section is scrolled through.
  void pose(int k, float act, vec4 a, vec4 b, vec4 c, out vec3 p, out vec4 q, out vec3 s, out float hot) {
    p = a.xyz; hot = a.w; q = b; s = c.xyz;
    float seed = c.w, t = uTime;
    if (k == 0) {
      float w = p.x * 0.85 + t * 0.8;
      p.y += sin(w) * 0.42 + sin(p.z * 0.95 - t * 0.55 + p.x * 0.4) * 0.3;
      q = spin(vec3(0.0, 0.0, 1.0), cos(w) * 0.34);
    } else if (k == 1) {
      // A hand sweeps the dial and lifts the slots that are due.
      float hand = smoothstep(0.86, 1.0, fract(atan(p.y, p.x) / 6.28318 + act * 0.9 + t * 0.05));
      p.z += hand * (0.3 + hot * 0.9);
      hot = max(hot * (0.4 + 0.6 * hand), hand * 0.5);
    } else if (k == 2) {
      // One partition slides out, then the matching rows fan from it.
      float slide = smoothstep(0.05, 0.5, act), fan = smoothstep(0.42, 0.85, act);
      p.y = mix(b.x, p.y, hot > 0.5 ? fan : 1.0);
      p.z *= slide * (hot > 0.5 ? 0.64 + 0.36 * fan : 1.0);
      s.y = mix(0.015, s.y, fan);
      hot *= max(slide * 0.7, fan);
      q = vec4(0.0, 0.0, 0.0, 1.0);
    } else if (k == 3) {
      // Pages lift off the stack one behind another.
      float page = float(gl_InstanceID / 1000);
      float open = 0.12 + 0.88 * smoothstep(0.0, 0.75, act);
      p -= (page - 2.0) * vec3(0.95, 0.3, -1.5) * (1.0 - open);
      hot = 1.0 - min(1.0, abs(page - floor(clamp(act, 0.0, 0.99) * 5.0)));
    } else if (k == 4) {
      // Unsorted to sorted.
      float m = clamp(act * 1.75 - 0.15 - seed * 0.55, 0.0, 1.0);
      m = m * m * (3.0 - 2.0 * m);
      p.xz = mix(b.xy, p.xz, m);
      p.y += sin(m * 3.14159) * (0.5 + seed * 1.6);
      hot *= m;
      q = vec4(0.0, 0.0, 0.0, 1.0);
    } else if (k == 5) {
      // The check moves upstream, leaving clean rows behind it.
      float gate = mix(2.6, -2.2, smoothstep(0.0, 0.9, act));
      float x = mod(p.x + 5.2 + t * 0.7, 10.4) - 5.2;
      float loose = 1.0 - smoothstep(gate - 1.3, gate, x);
      vec3 stray = vec3(sin(seed * 91.0), sin(seed * 57.0 + t * 0.5), cos(seed * 73.0 + t * 0.4));
      float fall = hot * max(0.0, x - gate - 0.1);
      p = vec3(x, p.y, p.z) + stray * loose * vec3(0.4, 1.25, 1.1);
      p.y -= fall * fall * 0.9;
      p.z += fall * 0.5;
      q = spin(normalize(stray + 0.01), loose * 2.4 + fall * 1.6);
      hot *= smoothstep(gate - 0.5, gate + 0.1, x);
      s *= smoothstep(5.2, 4.2, abs(x)) * smoothstep(-5.0, -3.8, p.y);
    } else if (k == 6) {
      p *= 0.72 + 0.28 * smoothstep(0.0, 0.7, act);
      p.xz = rot(t * 0.12 + act * 1.5) * p.xz;
      p.y += sin(t * 0.8 + seed * 20.0) * 0.05;
      hot *= smoothstep(0.2, 0.7, act);
      s *= 1.0 + hot * 0.7;
    } else if (k == 7) {
      // One block becomes two, joined by a token.
      float split = smoothstep(0.05, 0.65, act);
      if (hot > 0.5) {
        p.x = mod(p.x + 1.9 + t * 0.7, 2.2) - 1.9;
        s *= smoothstep(0.5, 0.8, act);
      } else {
        p.x += (p.x < -1.0 ? 1.55 : -0.75) * (1.0 - split);
        p.y += sin(t * 0.9 + step(-1.0, p.x) * 2.0) * 0.08 * split;
      }
    } else if (k == 8) {
      p.y += sin(p.x * 0.3 + t * 0.5) * 0.16;
    } else {
      float w = sin(p.x * 0.7 + t * 1.1);
      p.z += w * 0.16;
      p.y += sin(t * 0.9) * 0.08;
    }
  }

  void main() {
    float seed = aSizeA.w;
    vec3 p, s; vec4 q; float hot;
    pose(uFrom, uActA, aPlaceA, aTiltA, aSizeA, p, q, s, hot);

    if (uMix > 0.0) {
      vec3 pb, sb; vec4 qb; float hb;
      pose(uTo, uActB, aPlaceB, aTiltB, aSizeB, pb, qb, sb, hb);
      // Rows leave in a wave and travel together in a turning current.
      float wait = 0.5 * (seed * 0.35 + 0.65 * clamp(p.x / 11.0 + 0.5, 0.0, 1.0));
      float m = clamp((uMix - wait) / 0.5, 0.0, 1.0);
      m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
      float air = sin(m * 3.14159);
      p = mix(p, pb, m);
      p.xz = rot(air * (0.9 + seed * 0.9)) * p.xz * (1.0 + air * 0.22);
      p.y += air * (seed - 0.5) * 3.2;
      vec3 axis = normalize(vec3(sin(seed * 113.0), cos(seed * 71.0), 0.6));
      if (dot(q, qb) < 0.0) qb = -qb;
      q = join(spin(axis, air * 2.2), normalize(mix(q, qb, m)));
      s = mix(s, sb, m);
      hot = mix(hot, hb, m);
    }

    // On arrival the rows spell a word that faces the viewer, then melt into the table.
    if (uMelt < 1.0) {
      float m = clamp(uMelt * 1.7 - (seed * 0.25 + 0.45 * (aName.x + 0.5)), 0.0, 1.0);
      m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
      float cell = uName.y;
      vec3 word = vec3(0.0, -0.2, 0.0) + turn(uFacing, vec3(aName.xy * uName.x, -aName.z * cell * 1.6));
      p = mix(word, p, m);
      p.y += sin(m * 3.14159) * (seed - 0.3) * 1.2;
      vec4 face = dot(uFacing, q) < 0.0 ? -uFacing : uFacing;
      q = normalize(mix(face, q, m));
      s = mix(vec3(cell * 0.86, cell * 0.86, cell * 1.5), s, m);
    }

    // First appearance: the rows are dealt out one after another.
    if (uIntro < 1.0) {
      float up = clamp(uIntro * 1.9 - (seed * 0.25 + 0.65 * clamp(0.5 - p.x / 9.0, 0.0, 1.0)), 0.0, 1.0);
      up = 1.0 - pow(1.0 - up, 4.0);
      p.y += (1.0 - up) * (2.5 + seed * 2.5);
      q = join(spin(vec3(1.0, 0.0, 0.0), (1.0 - up) * 4.0), q);
      s *= up;
    }

    // While searching, only the matching rows are lit, and they rise towards the viewer.
    vec4 mid = viewMatrix * vec4(p, 1.0);
    float match = uLit[gl_InstanceID * RUNS / COUNT];
    hot = max(hot * (1.0 - uFinding), match);
    mid.z += match * 0.55;

    // Rows near the cursor part and light up.
    vec4 clip = projectionMatrix * mid;
    vec2 off = (clip.xy / clip.w - uMouse.xy) * vec2(uAspect, 1.0);
    float touch = smoothstep(0.3, 0.0, length(off)) * uMouse.z;
    mid.xy += off * touch * 1.3;
    mid.z += touch * 0.7;
    hot = max(hot, touch * touch * 1.4);

    // A ripple: a ring that runs outwards, lifting and lighting each row it passes.
    vec2 away = (clip.xy / clip.w - uPulse.xy) * vec2(uAspect, 1.0);
    float ring = (length(away) - uPulse.z * 1.25) * 7.0;
    ring = exp(-ring * ring) * exp(-uPulse.z * 0.9) * smoothstep(0.0, 0.12, uPulse.z);
    mid.xy += away / max(length(away), 0.05) * ring * 0.22;
    mid.z += ring * 1.1;
    hot = max(hot, ring * 1.15);

    vec4 mv = mid + vec4(mat3(viewMatrix) * turn(q, position * s), 0.0);
    vNormal = mat3(viewMatrix) * turn(q, normal);
    vHot = clamp(hot, 0.0, 1.0);
    vSeed = seed;
    vDepth = -mv.z;
    vLocal = position * s;
    vSize = s;
    vTurn = q;
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`

export const fragment = /* glsl */ `
  uniform vec3 uRow, uHot, uBg, uShade;
  uniform vec2 uFade;
  uniform float uPixel; // size of a pixel at distance 1
  varying vec3 vNormal, vLocal, vSize, vView;
  varying vec4 vTurn;
  varying float vHot, vSeed, vDepth;

  vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }

  void main() {
    // Rounded edges, drawn rather than modelled. They fade out before they would shimmer.
    float b = min(0.028, min(vSize.x, min(vSize.y, vSize.z)) * 0.3);
    vec3 n = normalize(vNormal);
    float crisp = smoothstep(0.6, 1.8, b / (uPixel * vDepth));
    if (crisp > 0.0) {
      vec3 edge = max(abs(vLocal) - (vSize * 0.5 - b), 0.0) * sign(vLocal);
      vec3 round = mat3(viewMatrix) * turn(vTurn, normalize(edge + 1e-5));
      n = normalize(mix(n, round, crisp));
    }

    vec3 v = normalize(-vView);
    vec3 r = reflect(-v, n);
    float key = max(dot(n, vec3(0.32, 0.79, 0.52)), 0.0);
    float sky = n.y * 0.5 + 0.5;
    vec3 base = mix(uRow * (0.9 + vSeed * 0.2), uHot, vHot);
    vec3 c = mix(base * uShade, base, clamp(0.12 + 0.42 * sky + 0.55 * key, 0.0, 1.0));

    // A studio reflected in lacquer: one large light above, one tall strip to the left.
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 4.0);
    float above = smoothstep(0.5, 0.95, r.y) * smoothstep(0.9, 0.3, abs(r.x));
    float strip = smoothstep(0.2, 0.08, abs(r.x + 0.62)) * smoothstep(-0.5, 0.1, r.y);
    c += (above * 0.4 + strip * 0.34) * (0.35 + 0.65 * fresnel) * (1.0 - vHot * 0.35);
    c += mix(uRow, uHot, vHot) * fresnel * 0.22;

    c = mix(c, uBg, smoothstep(uFade.x, uFade.y, vDepth));
    gl_FragColor = vec4(c, 1.0);
  }
`
