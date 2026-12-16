import type { Entity } from "./clusterium/live";
import type { Stage } from "./demo-fixture";
import type { Scenario } from "./demo-session";

export const namespaces = ["storefront","kube-system","jobs","default"] as const;
export const examples = [
  {label:"All Pods",command:"kubectl get pods -A -o wide"},
  {label:"By namespace",command:"kubectl get pods -n storefront -o wide"},
  {label:"By node",command:"kubectl get pods -A --field-selector spec.nodeName=worker-east -o wide"},
  {label:"Nodes",command:"kubectl get nodes -o wide"},
  {label:"Namespaces",command:"kubectl get namespaces"},
  {label:"Inspect database",command:"kubectl describe pod postgres-0 -n storefront"},
  {label:"Restart deployment",command:"kubectl rollout restart deployment/api -n storefront"},
  {label:"Rollout status",command:"kubectl rollout status deployment/api -n storefront"},
] as const;
export interface DemoResult {output:string; error?:boolean; filter?:{namespace:string;node:string}; select?:string; restart?:boolean; clear?:boolean}
const fail=(output:string):DemoResult=>({output:"error: "+output,error:true});
const state=(p:Entity)=>p.terminating?"Terminating":p.pod_failure??p.phase??"Unknown";
function table(rows:string[][]):string {
  const widths=rows[0].map((_,i)=>Math.max(...rows.map(row=>(row[i]??"").length)));
  return rows.map(row=>row.map((cell,i)=>i===row.length-1?cell:cell.padEnd(widths[i]+2)).join("")).join("\n");
}
export function runDemoCommand(input:string, entities:readonly Entity[], stage:Stage, scenario:Scenario, playing:boolean):DemoResult {
  const command=input.trim();
  if(command==="clear") return {output:"",clear:true};
  if(command==="help" || command==="kubectl help") return {output:"Local kubectl simulator — no shell or Kubernetes connection.\n"+examples.map(x=>x.command).join("\n")+"\nclear"};
  if(command.length>512 || !/^[a-zA-Z0-9_./= -]+$/.test(command)) return fail("Unsupported syntax. Type help for sample commands.");
  const args=command.split(/ +/);
  if(args.shift()!=="kubectl") return fail("Only supported kubectl demo commands are available.");
  const verb=args.shift(), resource=args.shift();
  const positional:string[]=[];
  let ns="storefront", all=false, node="", wide=false, explicitNamespace=false;
  while(args.length) {
    const arg=args.shift()!;
    if(arg==="-A" || arg==="--all-namespaces") {all=true;continue;}
    if(arg==="-n" || arg==="--namespace") {ns=args.shift()??"";explicitNamespace=true;continue;}
    if(arg==="-o" && args[0]==="wide"){args.shift();wide=true;continue;}
    if(arg==="--field-selector") {
      const value=args.shift()??"";
      if(!/^spec\.nodeName=[a-z0-9-]+$/.test(value)) return fail("Only spec.nodeName is supported.");
      node=value.slice("spec.nodeName=".length);continue;
    }
    if(arg.startsWith("-")) return fail("Unsupported option "+arg);
    positional.push(arg);
  }
  if(all&&explicitNamespace) return fail("Choose either a namespace or -A.");
  if(!namespaces.includes(ns as typeof namespaces[number])) return fail("Namespace not found: "+ns);
  const nodes=entities.filter(e=>e.kind==="Node");
  if(node&&!nodes.some(n=>n.name===node)) return fail("Unknown sample node: "+node);
  const pods=entities.filter(e=>e.kind==="Pod"&&(all||e.namespace===ns)&&(!node||e.node_name===node));
  if(verb==="get" && ["pods","pod","po"].includes(resource??"") && positional.length<=1) {
    const found=positional.length?pods.filter(p=>p.name===positional[0]):pods;
    if(positional.length&&!found.length) return fail("Pod not found: "+positional[0]);
    const headers=[...(all?["NAMESPACE"]:[]),"NAME","READY","STATUS",...(wide?["NODE"]:[])];
    return {output:found.length?table([headers,...found.map(p=>[...(all?[p.namespace??"-"]:[]),p.name,p.ready&&!p.terminating?"1/1":"0/1",state(p),...(wide?[p.node_name||"<none>"]:[])])]):"No resources found in "+(all?"the selected nodes":ns+" namespace")+".",filter:{namespace:all?"":ns,node},select:positional.length?found[0].uid:undefined};
  }
  if(verb==="get" && ["nodes","node","no"].includes(resource??"") && !positional.length&&!node&&!all&&!explicitNamespace) return {output:table([["NAME","STATUS","ROLES"],...nodes.map(n=>[n.name,"Ready",n.control_plane?"control-plane":"worker"])]),filter:{namespace:"",node:""}};
  if(verb==="get" && ["namespaces","namespace","ns"].includes(resource??"")&&!positional.length&&!node&&!all&&!wide&&!explicitNamespace) return {output:table([["NAME","STATUS"],...namespaces.map(n=>[n,"Active"])])};
  if(verb==="describe" && ["pod","pods","po"].includes(resource??"")&&positional.length===1&&!wide&&!all&&!node) {
    const p=pods.find(p=>p.name===positional[0]);
    if(!p)return fail("Pod not found: "+positional[0]);
    return {output:["Name: "+p.name,"Namespace: "+p.namespace,"Node: "+(p.node_name||"<none>"),"Status: "+state(p),"Ready: "+String(!!p.ready&&!p.terminating),"Source: local simulated fixture"].join("\n"),filter:{namespace:ns,node:""},select:p.uid};
  }
  if(verb==="rollout" && ["restart","status"].includes(resource??"") && positional.join(" ")==="deployment/api" && ns==="storefront"&&!node&&!all&&!wide) {
    if(resource==="restart") return {output:"deployment.apps/api restarted (simulated)\nWatch the replacement assemble and the old Pod dismantle on the map.",restart:true,filter:{namespace:"storefront",node:""}};
    return {output:stage===6?'deployment "api" successfully rolled out':stage===0&&!playing?'deployment "api" is ready (no rollout in progress)':"Waiting for deployment \"api\" rollout: "+(stage===1&&scenario==="restart"?"restart requested":stage<4?"replacement not Ready": "old Pod termination pending")};
  }
  return fail("Command not supported. Type help for the supported subset.");
}
