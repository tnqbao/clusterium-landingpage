import test from "node:test";
import assert from "node:assert/strict";
import { demoEntities } from "../src/demo-fixture";
import { initialSession, sessionReducer } from "../src/demo-session";
import { runDemoCommand, examples } from "../src/demo-kubectl";
const execute=(command:string,stage:0|1|2|3|4|5|6=0)=>runDemoCommand(command,demoEntities(stage,"restart"),stage,"restart",stage>0&&stage<6);
test("preset queries use the actual fixture and return matching map scopes",()=>{
  for(const preset of examples) assert.equal(execute(preset.command).error,undefined,preset.command);
  const ns=execute(examples[1].command);assert.deepEqual(ns.filter,{namespace:"storefront",node:""});assert.match(ns.output,/postgres-0/);assert.doesNotMatch(ns.output,/coredns-0/);
  const node=execute(examples[2].command);assert.deepEqual(node.filter,{namespace:"",node:"worker-east"});assert.match(node.output,/api-v1/);assert.doesNotMatch(node.output,/kafka-0/);
  assert.match(execute(examples[0].command,2).output,/<none>/);
  assert.equal(execute(examples[5].command).select,"pod-postgres-0");
});
test("unsupported commands never execute and rollout status reflects actual stage",()=>{
  for(const cmd of ["kubectl delete pod postgres-0","kubectl get secrets -A","kubectl get pods; whoami","kubectl get pods -o json","kubectl get pods --field-selector status.phase=Running","kubectl get pods -n missing","kubectl get pods -n storefront -A","kubectl rollout restart deployment/other"]) assert.equal(execute(cmd).error,true,cmd);
  assert.equal(execute(examples[6].command).restart,true);
  assert.match(execute(examples[7].command,3).output,/not Ready/);
  assert.match(execute(examples[7].command,6).output,/successfully rolled out/);
  assert.equal(demoEntities(1,"restart").find(e=>e.uid==="pod-api-v1")?.pod_failure,undefined);
  assert.equal(demoEntities(1,"restart").find(e=>e.uid==="pod-api-v1")?.ready,true);
});
test("rapid jumps, stale timers and repeated steps cannot interrupt active hoists",()=>{
  let s=sessionReducer(initialSession,{type:"step",stage:2});
  const previous=s.revision;
  s=sessionReducer(s,{type:"step",stage:3});assert.equal(s.settling,true);assert.deepEqual(s.starts,["pod-api-v2"]);
  assert.equal(sessionReducer(s,{type:"step",stage:6}),s);
  assert.equal(sessionReducer(s,{type:"tick",revision:previous}),s);
  s=sessionReducer(s,{type:"tick",revision:s.revision});assert.equal(s.settling,false);
  s=sessionReducer(s,{type:"step",stage:4});s=sessionReducer(s,{type:"step",stage:5});
  assert.deepEqual(s.ends,["pod-api-v1"]);
  const stale=s.revision;s=sessionReducer(s,{type:"reset"});assert.equal(s.stage,0);assert.equal(sessionReducer(s,{type:"tick",revision:stale}),s);
  s=sessionReducer(s,{type:"restart"});assert.equal(s.scenario,"restart");
  for(let i=0;i<6;i++)s=sessionReducer(s,{type:"tick",revision:s.revision});
  assert.equal(s.stage,6);assert.equal(s.playing,false);assert.equal(s.settling,false);
});

test("view changes do not reset rollout or invalidate its timer",()=>{
  let s=sessionReducer(initialSession,{type:"restart"});
  for(let i=0;i<3;i++)s=sessionReducer(s,{type:"tick",revision:s.revision});
  const changed=sessionReducer(s,{type:"scope"});
  assert.equal(changed.stage,3);assert.equal(changed.playing,true);assert.equal(changed.revision,s.revision);
  assert.equal(changed.settling,true);assert.deepEqual(changed.starts,[]);
  assert.equal(sessionReducer(changed,{type:"tick",revision:s.revision}).stage,4);
});