import type { Metadata } from "next";
import Link from "next/link";
import { Navigation } from "../nav";
import { Footer } from "../footer";
import { Install } from "../install";
import { docs, release, repository, version } from "../../src/site";

export const metadata: Metadata = {title:"Documentation",description:"Install and understand Clusterium, with versioned upstream references."};
const references = [
  ["Installation guide","install.md","Installer options, offline images, verification and removal."],
  ["Architecture","architecture.md","Discovery, graph, transport and external APIs."],
  ["Configuration","configuration.md","Core and Agent environment variables."],
  ["Asset catalog","asset-catalog.md","Visual model families and classification."],
  ["Telemetry limitations","telemetry-limitations.md","Capture, authentication, attribution and loss boundaries."],
  ["Streaming","stream.md","Snapshot, delta and resync contracts."],
  ["Flow identity and capacity","flow-identity-capacity.md","Identity and capacity boundaries."],
  ["Performance","performance.md","Performance verification and limitations."],
] as const;

export default function DocsPage() {
  return <div className="field-site"><Navigation active="docs"/>
    <main className="field-container docs-page">
      <div className="subpage-heading"><p className="field-kicker">DOCUMENTATION / {version.toUpperCase()}</p><h1>Run Clusterium.</h1><p>Installation, architecture and versioned technical references for your own Kubernetes cluster.</p></div>
      <div className="docs-layout">
        <nav className="docs-index" aria-label="Documentation sections"><p className="field-kicker">ON THIS PAGE</p><a href="#installation">01 / Installation</a><a href="#architecture">02 / Architecture</a><a href="#security">03 / Security &amp; limits</a><a href="#reference">04 / Reference</a><Link href="/demo">Interactive demo →</Link></nav>
        <div className="docs-content">
          <section id="installation" className="field-section"><p className="field-kicker">01 / INSTALLATION</p><h2>Start in discovery mode.</h2><p>Choose one installer per cluster and namespace. Release images target Linux/amd64. You need permission to create the namespace and cluster-scoped read-only RBAC. The discovery-only examples do not install node agents or an Ingress.</p><Install/><p><a href={docs+"install.md"}>Full installation guide ↗</a></p></section>
          <section id="architecture" className="field-section"><p className="field-kicker">02 / ARCHITECTURE</p><h2>Core, Agent and the map.</h2><div className="docs-components"><article><h3>Core</h3><p>Read-only Kubernetes discovery, bounded in-memory graph, asset classification and REST / WebSocket APIs.</p></article><article><h3>Agent (optional)</h3><p>Linux eBPF cgroup egress observation, bounded local aggregation and authenticated gRPC transport.</p></article><article><h3>Web UI</h3><p>Embedded topology explorer. No external database or message broker is required.</p></article></div><p><a href={docs+"architecture.md"}>Full architecture ↗</a></p></section>
          <section id="security" className="field-section"><p className="field-kicker">03 / SECURITY &amp; LIMITS</p><h2>Keep the service private.</h2><p>Core's HTTP API and UI are not an authentication boundary. Use loopback port-forwarding or an authenticated proxy. Discovery does not request Secrets. Optional traffic capture observes L3/L4 metadata, not payloads or application latency; review kernel, permissions and TLS requirements before enabling it.</p><p><a href={docs+"telemetry-limitations.md"}>Telemetry and security limitations ↗</a></p></section>
          <section id="reference" className="field-section"><p className="field-kicker">04 / REFERENCE</p><h2>Read the source documentation.</h2><p>This overview is based on the pinned release. Full technical documents remain maintained in the upstream repository.</p><div className="docs-reference">{references.map(([title,file,description])=><a key={file} href={docs+file}><strong>{title} ↗</strong><span>{description}</span></a>)}<a href={repository+"/blob/"+version+"/backend/api/openapi/clusterium.yaml"}><strong>OpenAPI ↗</strong><span>Versioned HTTP API specification.</span></a><a href={release}><strong>Release assets ↗</strong><span>Packages, manifests and checksums.</span></a></div></section>
        </div>
      </div>
    </main><Footer/>
  </div>;
}
