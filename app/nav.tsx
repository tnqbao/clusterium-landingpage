import Link from "next/link";
import { GitHubIcon } from "./icons";
import { release, repository, version } from "../src/site";

export function Navigation({active}: {active: "overview" | "demo" | "docs"}) {
  return <header className="field-container field-header">
    <Link href="/" className="field-brand"><img src="/icon.png" width={41} height={41} alt=""/><strong>Clusterium</strong><span>{version.toUpperCase()}</span></Link>
    <nav aria-label="Main navigation">
      <Link href="/" aria-current={active==="overview"?"page":undefined}>Overview</Link>
      <Link href="/demo" aria-current={active==="demo"?"page":undefined}>Demo</Link>
      <Link href="/docs" aria-current={active==="docs"?"page":undefined}>Docs</Link>
      <a href={release}>Releases</a>
    </nav>
    <a className="github-link field-github" href={repository}><GitHubIcon/> GitHub <span aria-hidden="true">→</span></a>
  </header>;
}
