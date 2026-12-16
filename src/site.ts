export const repository = "https://github.com/tnqbao/clusterium";
export const version = "v1.1.5";
export const release = repository + "/releases/tag/" + version;
export const docs = repository + "/blob/" + version + "/docs/";
export const download = repository + "/releases/download/" + version + "/";
export const installMethods = [
  { name: "Helm", description: "Install Core with the embedded map. Node agents are disabled.", command: ["helm upgrade --install clusterium \\", "  " + download + "clusterium-" + version.slice(1) + ".tgz \\", "  --namespace clusterium --create-namespace \\", "  --set agent.enabled=false --wait"].join("\n") },
  { name: "YAML", description: "Apply the discovery-only release manifest.", command: "kubectl apply -f " + download + "install.yaml" },
  { name: "Argo CD", description: "Requires an existing Argo CD installation in argocd. Review the destination before syncing.", command: "kubectl apply -f " + download + "application.yaml\nargocd app sync clusterium" },
] as const;
export const openMap = "kubectl -n clusterium rollout status deployment/clusterium-core\nkubectl -n clusterium port-forward --address 127.0.0.1 svc/clusterium-core 8080:8080";
