import { CopyButton } from '@/components/copy'
import { Panel } from '@/components/panel'
import { SearchButton, SearchDialog } from '@/components/search'
import Stage from '@/components/stage'
import { Roll, Words } from '@/components/text'
import { EMAIL, GITHUB, LINKEDIN, PITCH, RESUME, projects, record, skills, systems } from '@/lib/content'
import { vars } from '@/lib/vars'

export default function Home() {
  return (
    <>
      <Stage />
      <a className="skip" href="#work">Skip to work</a>

      <header>
        <div className="who">
          <a href="#top" className="mark">Shivansh Pathak</a>
          <p>Backend developer at Genpact<span>, Noida</span></p>
        </div>
        <nav aria-label="Page">
          <a href="#work" data-spy="work">Work</a>
          <a href="#projects" data-spy="projects">Projects</a>
          <a href="#skills" data-spy="skills">Skills</a>
        </nav>
        <SearchButton className="find js" label="Search my work">
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.8" /><path d="m13 13 4.8 4.8" /></svg>
          <span>Search</span>
        </SearchButton>
        <a className="button" href={`mailto:${EMAIL}`}>Email me</a>
      </header>
      <SearchDialog />

      <main>
        <section id="top" className="hero" data-shape="0">
          <h1><Words text="Nobody should have to wait for data." slow="wait" /></h1>
          <p className="lead">
            I build the backends that fix that: reports that run themselves, search that keeps up with your typing,
            and queries that take half as long. Python, Java and AWS.
          </p>
          <div className="actions">
            <a className="button solid" href="#work">See what I built</a>
            <a className="button" href={RESUME} target="_blank" rel="noopener">Resume</a>
            <a className="button" href={LINKEDIN}>LinkedIn</a>
            <a className="button" href={GITHUB}>GitHub</a>
          </div>
          <div className="foot">
            <p className="caption">5,000 rows of data. Scroll to see what I do with them<span className="js">, or <SearchButton>search them</SearchButton></span>.</p>
            <ul className="proof">
              <li><a href="#scheduler"><strong><Roll text="3,500+" /></strong> reports a month, run automatically</a></li>
              <li><a href="#data-grid"><strong>Half the wait</strong> for previews and grid queries</a></li>
              <li><a href="#autocomplete"><strong>Milliseconds</strong> to search millions of values</a></li>
            </ul>
          </div>
        </section>

        <div id="work">
          <nav className="index" aria-label="Systems">
            {systems.map((s) => <a key={s.id} href={`#${s.id}`} data-spy={s.id}>{s.name}</a>)}
          </nav>
          <section className="opener">
            <h2 className="sr">Work at Genpact, August 2024 to present</h2>
            <p className="pitch" data-scrub>
              <span className="sr">{PITCH}</span>
              <span aria-hidden="true" style={vars({ '--n': PITCH.split(' ').length })}>
                {PITCH.split(' ').map((w, i) => <span key={i} style={vars({ '--i': i })}>{w} </span>)}
              </span>
            </p>
          </section>
          {systems.map((s, i) => <Panel key={s.id} step={s} shape={i + 1} />)}
        </div>

        <div id="projects">
          {projects.map((p, i) => <Panel key={p.id} step={p} shape={systems.length + i + 1} />)}
        </div>

        <section id="skills" className="skills" data-shape="8">
          <h2 className="rv"><Words text="What I build with" /></h2>
          <dl className="table">
            {skills.map(([k, v]) => <div key={k} className="rv"><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <h2 className="rv"><Words text="A few more numbers" /></h2>
          <dl className="table strong">
            {record.map(([k, v]) => <div key={k} className="rv"><dt><Roll text={k} /></dt><dd>{v}</dd></div>)}
          </dl>
        </section>

        <section id="contact" className="contact" data-shape="9">
          <h2 className="rv"><Words text="Have a slow system? I’d like to meet it." /></h2>
          <p className="rv">
            I’ll talk to the people who use it, find what’s slow, build the fix, and leave you docs that explain it. Email is the best way to reach me.
          </p>
          <p className="mail rv"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          <div className="actions rv">
            <CopyButton text={EMAIL} label="Copy email" />
            <a className="button" href={RESUME} target="_blank" rel="noopener">Resume</a>
            <a className="button" href={LINKEDIN}>LinkedIn</a>
            <a className="button" href={GITHUB}>GitHub</a>
          </div>
        </section>
      </main>
    </>
  )
}
