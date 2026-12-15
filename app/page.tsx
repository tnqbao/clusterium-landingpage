import Link from "next/link";
import { Navigation } from "./nav";
import { Install } from "./install";
import { docs, release, repository } from "../src/site";
export default function Home() {
  return <>
    <Navigation />
    <main>
      <section className="hero container">
        <div className="hero-copy">
          <a href={release} className="release-note"><span>NEW</span> Clusterium v1.0.0 is available <b>→</b></a>
          <h1>See your Kubernetes<br/><span>cluster in 3D.</span></h1>
          <p>Explore nodes, Pods and services in an interactive 3D city. See where workloads run, understand their relationships and follow changes as they happen.</p>
          <div className="actions"><Link href="/demo" className="button primary">Try interactive demo <span>↗</span></Link><a href="#quick-start" className="button secondary">Get started <span>→</span></a></div>
          <div className="hero-meta">Self-hosted <i /> Read-only discovery <i /> Go · eBPF · Three.js</div>
        </div>
        <figure className="product-frame"><div className="frame-bar"><span className="frame-dots"><i/><i/><i/></span><span>clusterium / topology</span><span>v1.0.0</span></div><img src="/media/topology.png" width={2112} height={1230} alt="Actual Clusterium 3D node island with PostgreSQL, Kafka, Redis, RabbitMQ and MinIO Pods" fetchPriority="high"/><figcaption>Actual Clusterium workspace · sample cluster</figcaption></figure>
      </section>
      <section id="features" className="section container">
        <div className="section-heading"><p className="eyebrow">01 / Topology</p><h2>Understand what is running.<br/>And where.</h2><p>From a Kubernetes API resource to a visual map — inspect the infrastructure without modifying it.</p></div>
        <div className="feature-grid">
          <article><span className="feature-icon">▦</span><h3>Nodes and namespaces</h3><p>Group resources into islands. Select Pods to inspect their namespace, node and lifecycle state.</p></article>
          <article><span className="feature-icon">◇</span><h3>Recognizable workloads</h3><p>PostgreSQL warehouses, Kafka rail terminals, Redis depots and a functional model catalog.</p></article>
          <article><span className="feature-icon">↻</span><h3>Pod lifecycle</h3><p>See Pending and failed Pods, and watch a replacement appear as its rollout progresses.</p></article>
          <article><span className="feature-icon">⇄</span><h3>Observed traffic</h3><p>Optional passive eBPF observation shows TCP/UDP metadata, not guessed destinations or packet payloads.</p></article>
        </div>
      </section>
      <section className="section demo-section">
        <div className="container split">
          <div className="section-heading"><p className="eyebrow">02 / Interactive demo</p><h2>Explore before<br/>you install.</h2><p>Try the original 3D renderer with an isolated sample cluster. Rotate the camera, inspect a Pod, change grouping and simulate a failed workload recovering.</p><Link href="/demo" className="button primary">Open demo ↗</Link><p className="fine">No account, kubeconfig or cluster connection required.</p></div>
          <figure className="video-frame"><video controls playsInline preload="none" poster="/media/topology.png" aria-label="Simulated Pod crash and rollout recording"><source src="/media/rollout.mp4" type="video/mp4"/></video><figcaption>13-second recording · simulated Pod crash and replacement</figcaption></figure>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading"><p className="eyebrow">03 / Architecture</p><h2>Built for your cluster.</h2><p>Self-hosted. Bounded in-memory state. No separate database or message broker.</p></div>
        <div className="architecture"><div><small>INPUT</small><h3>Kubernetes API</h3><p>get / list / watch</p><hr/><h3>eBPF Agent</h3><p>Optional Linux node telemetry</p></div><span>→</span><div><small>CORE</small><h3>Go</h3><p>Topology &amp; classification</p><p>TLS gRPC · REST · WebSocket</p></div><span>→</span><div><small>VIEW</small><h3>Web workspace</h3><p>Next.js · Three.js</p><p>Map &amp; inventory</p></div></div>
        <a className="text-link" href={docs+"architecture.md"}>Explore architecture ↗</a>
      </section>
      <section id="quick-start" className="section install-section">
        <div className="container install-layout"><div className="section-heading"><p className="eyebrow">04 / Quick start</p><h2>Run it on<br/>your cluster.</h2><p>Start in discovery-only mode. Requires Linux/amd64 nodes, kubectl and permission to install workloads and cluster-scoped read-only RBAC.</p><a className="text-link" href={docs+"install.md"}>Full installation guide ↗</a><aside className="security"><strong>Keep the workspace private.</strong><p>Core has no built-in user authentication. Use local port-forwarding or an authenticated proxy.</p></aside></div><Install/></div>
      </section>
      <section id="references" className="section container"><div className="section-heading"><p className="eyebrow">05 / Resources</p><h2>Read. Build. Contribute.</h2></div><div className="resource-grid">
        <div><h3>Documentation</h3><a href={docs+"install.md"}>Installation ↗</a><a href={docs+"configuration.md"}>Configuration ↗</a><a href={docs+"asset-catalog.md"}>Asset catalog ↗</a></div>
        <div><h3>Developers</h3><a href={repository+"/blob/v1.0.0/backend/api/openapi/clusterium.yaml"}>API reference ↗</a><a href={docs+"stream.md"}>WebSocket protocol ↗</a><a href={docs+"telemetry-limitations.md"}>Telemetry limitations ↗</a></div>
        <div><h3>Project</h3><a href={repository}>Source code ↗</a><a href={release}>Releases ↗</a><a href={repository+"/issues"}>Issues &amp; contributions ↗</a></div>
      </div></section>
    </main>
    <footer className="container footer"><span>Clusterium <small>v1.0.0</small></span><a href="https://github.com/tnqbao/clusterium-landingpage">Website source ↗</a><a href={repository}>GitHub ↗</a></footer>
  </>;
}
