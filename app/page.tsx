import Link from "next/link";
import { Navigation } from "./nav";
import { Install } from "./install";
import { FeatureIcon, GitHubIcon } from "./icons";
import { LandingMotion } from "./landing-motion";
import { HeroCity } from "./hero-city";
import { FeatureVisual } from "./feature-visuals";
import "./landing-motion.css";
import { docs, release, repository } from "../src/site";
export default function Home() {
  return <>
    <Navigation />
    <main className="landing-page">
      <LandingMotion/>
      <section className="hero hero-v3 container">
        <div className="hero-copy">
          <a href={release} className="release-note"><span>RELEASE</span> Clusterium v1.0.0 <b>→</b></a>
          <h1>Kubernetes.<br/><span>In a new dimension.</span></h1>
          <p>Turn your cluster into an interactive 3D city. See where Pods run, recognize your infrastructure, and watch workloads change in real time.</p>
          <div className="actions"><Link href="/demo" className="button primary">Try interactive demo <span>↗</span></Link><a href="#quick-start" className="button secondary">Get started <span>→</span></a></div>
          <div className="hero-meta"><span>Self-hosted</span><i/><span>Read-only discovery</span><i/><span>No external database</span></div>
          <div className="hero-code"><span>$</span><code>helm upgrade --install clusterium …</code><a href="#quick-start">Quick start →</a></div>
        </div>
        <HeroCity/>
      </section>
      <div className="stack-band"><div className="container stack-inner"><span>BUILT WITH</span><span>Go</span><span>Kubernetes</span><span>eBPF</span><span>Three.js</span><span>Next.js</span><a href={docs+"architecture.md"}>Architecture ↗</a></div></div>
      <section id="features" className="section container">
        <div className="section-heading" data-reveal=""><p className="eyebrow">01 / Topology</p><h2>More than a dashboard.</h2><p>Every island, building and connection represents a Kubernetes concept. Explore the actual placement and lifecycle of your workloads.</p></div>
        <div className="feature-grid">
          <article data-reveal="" className="feature-1"><span className="feature-icon"><FeatureIcon kind="nodes"/></span><span className="feature-index">01</span><h3>Nodes and namespaces</h3><p>Group resources into islands. Select Pods to inspect their namespace, node and lifecycle state.</p><FeatureVisual kind="nodes"/></article>
          <article data-reveal="" className="feature-2"><span className="feature-icon"><FeatureIcon kind="models"/></span><span className="feature-index">02</span><h3>Recognizable workloads</h3><p>PostgreSQL warehouses, Kafka rail terminals, Redis depots and a functional model catalog.</p><FeatureVisual kind="models"/></article>
          <article data-reveal="" className="feature-3"><span className="feature-icon"><FeatureIcon kind="lifecycle"/></span><span className="feature-index">03</span><h3>Pod lifecycle</h3><p>See Pending and failed Pods, and watch a replacement appear as its rollout progresses.</p><FeatureVisual kind="lifecycle"/></article>
          <article data-reveal="" className="feature-4"><span className="feature-icon"><FeatureIcon kind="traffic"/></span><span className="feature-index">04</span><h3>Observed traffic</h3><p>Optional passive eBPF observation shows TCP/UDP metadata, not guessed destinations or packet payloads.</p><FeatureVisual kind="traffic"/></article>
        </div>
      </section>
      <section className="section demo-section">
        <div className="container split">
          <div className="section-heading" data-reveal=""><p className="eyebrow">02 / Interactive demo</p><h2>Explore before<br/>you install.</h2><p>Try the original 3D renderer with an isolated sample cluster. Rotate the camera, inspect a Pod, change grouping and simulate a failed workload recovering.</p><Link href="/demo" className="button primary">Open demo ↗</Link><p className="fine">No account, kubeconfig or cluster connection required.</p></div>
          <figure className="video-frame" data-reveal=""><video controls playsInline preload="none" poster="/media/topology.png" aria-label="Simulated Pod crash and rollout recording"><source src="/media/rollout.mp4" type="video/mp4"/></video><figcaption>13-second recording · simulated Pod crash and replacement</figcaption></figure>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading" data-reveal=""><p className="eyebrow">03 / Architecture</p><h2>Built for your cluster.</h2><p>Self-hosted. Bounded in-memory state. No separate database or message broker.</p></div>
        <div className="architecture" data-reveal=""><div><small>INPUT</small><h3>Kubernetes API</h3><p>get / list / watch</p><hr/><h3>eBPF Agent</h3><p>Optional Linux node telemetry</p></div><span className="architecture-connector" aria-hidden="true"><i/></span><div><small>CORE</small><h3>Go</h3><p>Topology &amp; classification</p><p>TLS gRPC · REST · WebSocket</p></div><span className="architecture-connector" aria-hidden="true"><i/></span><div><small>VIEW</small><h3>Web workspace</h3><p>Next.js · Three.js</p><p>Map &amp; inventory</p></div></div>
        <a className="text-link" href={docs+"architecture.md"}>Explore architecture ↗</a>
      </section>
      <section id="quick-start" className="section install-section">
        <div className="container install-layout"><div className="section-heading" data-reveal=""><p className="eyebrow">04 / Quick start</p><h2>Run it on<br/>your cluster.</h2><p>Start in discovery-only mode. Requires Linux/amd64 nodes, kubectl and permission to install workloads and cluster-scoped read-only RBAC.</p><a className="text-link" href={docs+"install.md"}>Full installation guide ↗</a><aside className="security"><strong>Keep the workspace private.</strong><p>Core has no built-in user authentication. Use local port-forwarding or an authenticated proxy.</p></aside></div><Install/></div>
      </section>
      <section id="references" className="section container"><div className="section-heading" data-reveal=""><p className="eyebrow">05 / Resources</p><h2>Build with Clusterium.</h2></div><div className="resource-grid" data-reveal="">
        <div><h3>Documentation</h3><a href={docs+"install.md"}>Installation ↗</a><a href={docs+"configuration.md"}>Configuration ↗</a><a href={docs+"asset-catalog.md"}>Asset catalog ↗</a></div>
        <div><h3>Developers</h3><a href={repository+"/blob/v1.0.0/backend/api/openapi/clusterium.yaml"}>API reference ↗</a><a href={docs+"stream.md"}>WebSocket protocol ↗</a><a href={docs+"telemetry-limitations.md"}>Telemetry limitations ↗</a></div>
        <div><h3>Project</h3><a href={repository}>Source code ↗</a><a href={release}>Releases ↗</a><a href={repository+"/issues"}>Issues &amp; contributions ↗</a></div>
      </div></section>
      <section className="community-band"><div className="container community-inner" data-reveal=""><div><p className="eyebrow">OPEN DEVELOPMENT</p><h2>Make the map better.</h2><p>Explore the source, report a bug, or contribute a new workload model.</p></div><div className="community-actions"><a className="button" href={repository}><GitHubIcon/> View source ↗</a><a href={repository+"/issues"}>Open an issue →</a></div></div></section>
    </main>
    <footer className="container footer"><span>Clusterium <small>v1.0.0</small></span><a href="https://github.com/tnqbao/clusterium-landingpage">Website source ↗</a><a className="footer-github" href={repository}><GitHubIcon/> GitHub ↗</a></footer>
  </>;
}
