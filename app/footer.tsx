import Link from "next/link";
import { docs, release, repository, version } from "../src/site";

export function Footer() {
  return <footer id="references" className="field-container field-footer">
    <div className="footer-columns">
      <div className="footer-about"><Link href="/">Clusterium</Link><p>A self-hosted Kubernetes topology explorer.</p></div>
      <div><h3>DOCUMENTATION</h3><Link href="/docs#installation">Installation</Link><Link href="/docs#architecture">Architecture</Link><a href={repository+"/blob/"+version+"/backend/api/openapi/clusterium.yaml"}>API reference ↗</a></div>
      <div><h3>DEVELOPMENT</h3><a href={repository}>GitHub repository ↗</a><a href={release}>Releases ↗</a><a href={repository+"/issues"}>Report an issue ↗</a></div>
      <div><h3>EXPERIENCE</h3><Link href="/demo">Interactive demo</Link><a href={docs+"asset-catalog.md"}>Asset catalog ↗</a><a href={docs+"telemetry-limitations.md"}>Telemetry limits ↗</a></div>
    </div>
    <div className="footer-colophon"><a href="https://github.com/tnqbao/clusterium-landingpage">CLUSTERIUM / WEBSITE SOURCE ↗</a><span>FIELD NOTES — 01</span></div>
  </footer>;
}
