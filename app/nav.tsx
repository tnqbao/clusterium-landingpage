import Link from "next/link";
import { GitHubIcon } from "./icons";
import { docs, release, repository, version } from "../src/site";
export function Navigation() {
  return <header className="site-header"><div className="nav-inner">
    <Link href="/" className="brand"><img src="/icon.png" width="32" height="32" alt="" />Clusterium</Link>
    <nav aria-label="Main navigation"><Link href="/#features">Features</Link><Link href="/demo">Demo</Link><a href={docs + "install.md"}>Docs</a><a href={release} className="version">{version}</a></nav>
    <a className="github-link" href={repository}><GitHubIcon/> GitHub <span aria-hidden="true">↗</span></a>
  </div></header>;
}
