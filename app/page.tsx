import Link from "next/link";
import { Install } from "./install";
import { GitHubIcon } from "./icons";
import { LandingMotion } from "./landing-motion";
import { HeroCity } from "./hero-city";
import "./field-notes.css";
import { docs, release, repository, version } from "../src/site";

function HowItWorks() {
  return <section id="features" className="field-container field-section how-section">
    <p className="field-kicker">003 / HOW IT WORKS</p>
    <h2>Objects become places.</h2>
    <div className="how-grid">
      <article data-reveal="">
        <span className="field-kicker">01</span>
        <div className="how-diagram resource-diagram" aria-hidden="true">{["Node","Pod","Service"].map(name => <div key={name}><i>{name[0]}</i><span>{name}</span></div>)}</div>
        <h3>Discover</h3><p>Kubernetes API: get, list, watch.<br/>Allowlisted inventory; no Secret requests.</p>
      </article>
      <article data-reveal="">
        <span className="field-kicker">02</span>
        <div className="how-diagram cube-diagram" aria-hidden="true">{[0,1,2].map(i => <svg key={i} viewBox="0 0 64 72" fill="none"><path d="M32 3 62 20v34L32 71 2 54V20L32 3ZM2 20l30 17 30-17M32 37v34"/></svg>)}</div>
        <h3>Classify</h3><p>Resource metadata selects a 3D asset.<br/>Nodes, Pods and workload identity.</p>
      </article>
      <article data-reveal="">
        <span className="field-kicker">03</span>
        <div className="how-diagram flow-diagram" aria-hidden="true"><span>GO CORE</span><div className="flow-wire"><small>WS</small><i/></div><span>WEB UI</span></div>
        <h3>Explore</h3><p>Go Core serves topology via REST / WS.<br/>Optional eBPF observes L3/L4 metadata.</p>
      </article>
    </div>
  </section>;
}

export default function Home() {
  return <div className="field-site">
    <header className="field-container field-header">
      <Link href="/" className="field-brand"><img src="/icon.png" width={41} height={41} alt=""/> <strong>Clusterium</strong><span>{version.toUpperCase()}</span></Link>
      <nav aria-label="Main navigation"><Link href="/" aria-current="page">Overview</Link><Link href="/demo">Demo</Link><a href={docs+"install.md"}>Docs</a><a href={release}>Releases</a></nav>
      <a className="github-link field-github" href={repository}><GitHubIcon/> GitHub <span>→</span></a>
    </header>
    <main className="landing-page">
      <LandingMotion/>
      <HeroCity/>
      <HowItWorks/>
      <section id="quick-start" className="field-container field-section field-install">
        <div className="install-intro" data-reveal="">
          <p className="field-kicker">004 / GET STARTED</p>
          <h2>Bring your own<br/>cluster.</h2>
          <p>Start in discovery-only mode.<br/>Install with Helm, YAML or Argo CD.</p>
          <a href={docs+"install.md"}>Read installation guide ↗</a>
          <details className="install-requirements"><summary>Requirements &amp; security</summary><p>Linux/amd64, kubectl and permission to create workloads and cluster-scoped read-only RBAC. Core has no built-in user authentication. Keep it private or behind an authenticated proxy.</p></details>
        </div>
        <Install/>
      </section>
    </main>
    <footer id="references" className="field-container field-footer">
      <div className="footer-columns">
        <div className="footer-about"><Link href="/">Clusterium</Link><p>A self-hosted Kubernetes topology explorer.</p></div>
        <div><h3>DOCUMENTATION</h3><a href={docs+"install.md"}>Installation ↗</a><a href={docs+"architecture.md"}>Architecture ↗</a><a href={repository+"/blob/"+version+"/backend/api/openapi/clusterium.yaml"}>API reference ↗</a></div>
        <div><h3>DEVELOPMENT</h3><a href={repository}>GitHub repository ↗</a><a href={release}>Releases ↗</a><a href={repository+"/issues"}>Report an issue ↗</a></div>
        <div><h3>EXPERIENCE</h3><Link href="/demo">Interactive demo ↗</Link><a href={docs+"asset-catalog.md"}>Asset catalog ↗</a><a href={docs+"telemetry-limitations.md"}>Telemetry limits ↗</a></div>
      </div>
      <div className="footer-colophon"><a href="https://github.com/tnqbao/clusterium-landingpage">CLUSTERIUM / WEBSITE SOURCE ↗</a><span>FIELD NOTES — 01</span></div>
    </footer>
  </div>;
}
