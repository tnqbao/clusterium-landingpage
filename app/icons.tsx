import type { SVGProps } from "react";

export function GitHubIcon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
    <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16.99 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.64 0c2.15-1.45 3.1-1.15 3.1-1.15.61 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z"/>
  </svg>;
}

export function FeatureIcon({ kind }: { kind: "nodes" | "models" | "lifecycle" | "traffic" }) {
  return <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === "nodes" && <><rect x="11" y="3" width="10" height="8" rx="1.5"/><rect x="3" y="21" width="10" height="8" rx="1.5"/><rect x="19" y="21" width="10" height="8" rx="1.5"/><path d="M16 11v5M8 21v-5h16v5"/><path d="M14 7h4M6 25h4m12 0h4"/></>}
    {kind === "models" && <><path d="m16 3 12 7v13l-12 7-12-7V10L16 3Z"/><path d="m4 10 12 7 12-7M16 17v13M10 6.5l12 7v6"/></>}
    {kind === "lifecycle" && <><path d="M26 12a11 11 0 0 0-19-5L4 10m0-6v6h6m-4 10a11 11 0 0 0 19 5l3-3m0 6v-6h-6"/><path d="M12 16l3 3 6-7"/></>}
    {kind === "traffic" && <><rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="22" y="21" width="7" height="7" rx="1.5"/><path d="M10 7.5h10a5 5 0 0 1 5 5V17m-3-3 3 3 3-3M22 24.5H12a5 5 0 0 1-5-5V15m-3 3 3-3 3 3"/></>}
  </svg>;
}
