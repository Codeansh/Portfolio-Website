import {
  BoxGeometry, Color, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Quaternion, ShaderMaterial, Vector2, Vector3,
} from 'three'
import { RUNS } from '../search'
import { packName } from './name'
import { fragment, vertex } from './shaders'
import { COUNT, SHAPE_COUNT, packShape } from './shapes'

/** All 5,000 rows as one mesh, drawn in a single call. The shader moves them between two shapes. */
export function createRows(word: string, family: string) {
  const box = new BoxGeometry(1, 1, 1)
  const geometry = new InstancedBufferGeometry()
  geometry.index = box.index
  geometry.setAttribute('position', box.attributes.position)
  geometry.setAttribute('normal', box.attributes.normal)
  geometry.instanceCount = COUNT
  const { places, cell } = packName(word, family)
  geometry.setAttribute('aName', new InstancedBufferAttribute(places, 3))

  // Every shape is uploaded once. Moving on only changes which two are bound.
  const shapes = Array.from({ length: SHAPE_COUNT }, (_, k) => {
    const { place, tilt, size } = packShape(k)
    return {
      Place: new InstancedBufferAttribute(place, 4),
      Tilt: new InstancedBufferAttribute(tilt, 4),
      Size: new InstancedBufferAttribute(size, 4),
    }
  })
  const bind = (slot: 'A' | 'B', k: number) => {
    geometry.setAttribute(`aPlace${slot}`, shapes[k].Place)
    geometry.setAttribute(`aTilt${slot}`, shapes[k].Tilt)
    geometry.setAttribute(`aSize${slot}`, shapes[k].Size)
  }

  const uniforms = {
    uFrom: { value: 0 }, uTo: { value: 1 }, uMix: { value: 0 }, uActA: { value: 0 }, uActB: { value: 0 },
    uTime: { value: 0 }, uIntro: { value: 0 }, uAspect: { value: 1 }, uPixel: { value: 0.001 },
    uMouse: { value: new Vector3() },
    uMelt: { value: 1 }, uName: { value: new Vector2(1, cell) }, uFacing: { value: new Quaternion() },
    // Starts part way through its wait, so the first ripple sets off as the word melts.
    uPulse: { value: new Vector3(0, 0, 3.1) },
    uRow: { value: new Color() }, uHot: { value: new Color() }, uBg: { value: new Color() }, uShade: { value: new Color() },
    uFade: { value: new Vector2(14, 30) },
    uFinding: { value: 0 }, uLit: { value: new Float32Array(RUNS) },
  }
  const material = new ShaderMaterial({ defines: { RUNS, COUNT }, vertexShader: vertex, fragmentShader: fragment, uniforms })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false

  let bound = -1
  return {
    mesh,
    uniforms,
    /** Row size relative to the width of the word. */
    cell,
    /** Travel from shape i to the one after it. */
    show(i: number) {
      if (i === bound) return
      bound = i
      bind('A', i)
      bind('B', i + 1)
      uniforms.uFrom.value = i
      uniforms.uTo.value = i + 1
    },
    dispose() {
      geometry.dispose()
      box.dispose()
      material.dispose()
    },
  }
}
