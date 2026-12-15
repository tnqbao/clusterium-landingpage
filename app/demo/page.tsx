import type { Metadata } from "next";
import { Navigation } from "../nav";
import { DemoWorkspace } from "./workspace";
export const metadata: Metadata = { title: "Interactive demo", description: "Explore a simulated Kubernetes cluster using the original Clusterium 3D renderer." };
export default function DemoPage() {
  return <><Navigation/><DemoWorkspace/></>;
}
