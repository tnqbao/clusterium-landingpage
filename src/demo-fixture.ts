import type { Entity } from "./clusterium/live";
import { ASSEMBLY_MS, DISMANTLE_MS } from "./clusterium/pod-hoist";
export const stages = ["Healthy", "CrashLoopBackOff", "Pending replacement", "Assembling", "Replacement Ready", "Dismantling", "Recovered"] as const;
export type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const lastStage: Stage = 6;
export const stageDelays = [1800, 1350, 1100, ASSEMBLY_MS + 650, 1100, DISMANTLE_MS + 650, 0] as const;
const created = "2026-01-01T00:00:00Z";
const node = (name: string, control_plane = false): Entity => ({
  uid: "node-" + name, kind: "Node", name, control_plane, ready: true,
  host_network: false, terminating: false, created,
});
const pod = (name: string, nodeName: string, namespace: string, asset: string, category: string, product?: string): Entity => ({
  uid: "pod-" + name, kind: "Pod", name, namespace, node_name: nodeName,
  phase: "Running", ready: true, host_network: false, terminating: false, created,
  asset: { asset_id: asset, category, matched_rule: "demo-fixture", evidence: "simulated", classification_source: "asset_hint", confidence: 1, product },
});
export function demoEntities(stage: Stage, scenario: "failure" | "restart" = "failure"): Entity[] {
  const old = pod("api-v1", "worker-east", "storefront", "application-urban-small", "application");
  const replacement = pod("api-v2", "worker-east", "storefront", "application-urban-small", "application");
  if (stage >= 1 && scenario === "failure") { old.ready = false; old.pod_failure = "CrashLoopBackOff"; }
  if (stage === 5) { old.terminating = true; old.ready = false; }
  if (stage <= 3) { replacement.phase = "Pending"; replacement.ready = false; }
  if (stage === 2) delete replacement.node_name;
  return [
    node("control-plane", true), node("worker-east"), node("worker-west"),
    pod("coredns-0", "control-plane", "kube-system", "coredns-directory", "dns", "CoreDNS"),
    ...(stage < lastStage ? [old] : []),
    ...(stage >= 2 ? [replacement] : []),
    pod("postgres-0", "worker-east", "storefront", "database", "database", "PostgreSQL"),
    pod("redis-0", "worker-east", "storefront", "redis", "cache", "Redis"),
    pod("kafka-0", "worker-west", "storefront", "kafka", "event_streaming", "Kafka"),
    pod("rabbitmq-0", "worker-west", "storefront", "message-broker", "message_broker", "RabbitMQ"),
    pod("minio-0", "worker-west", "storefront", "object-storage", "object_storage", "MinIO"),
    pod("worker-0", "worker-west", "jobs", "background-worker", "background_worker"),
  ];
}
export function nextStage(stage: Stage): Stage { return ((stage + 1) % stages.length) as Stage; }
export function startIds(previous: Stage, current: Stage): string[] {
  return previous === 2 && current === 3 ? ["pod-api-v2"] : [];
}
export function endIds(previous: Stage, current: Stage): string[] {
  return previous === 4 && current === 5 ? ["pod-api-v1"] : [];
}
