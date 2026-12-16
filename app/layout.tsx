import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./field-notes.css";
import "./subpages.css";
export const metadata: Metadata = {
  title: { default: "Clusterium — Kubernetes in 3D", template: "%s | Clusterium" },
  description: "A self-hosted Kubernetes topology explorer. Inspect workloads, explore node placement and follow Pod lifecycle changes.",
  icons: { icon: "/icon.png" },
};
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
