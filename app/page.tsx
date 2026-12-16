
import { Install } from "./install";
import { Navigation } from "./nav";
import { Footer } from "./footer";
import { LandingMotion } from "./landing-motion";
import { HeroCity } from "./hero-city";

import { docs } from "../src/site";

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
    <Navigation active="overview"/>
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
    <Footer/>
  </div>;
}
