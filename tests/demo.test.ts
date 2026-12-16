import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { demoEntities, nextStage, startIds, endIds, stageDelays, lastStage } from "../src/demo-fixture";
import { ALLOWLISTED_ASSET_IDS, podAlert, scopeCityEntities, computeCityLayout, LayoutMemory } from "../src/clusterium/city-layout";
import { installMethods, openMap } from "../src/site";
test("fixture is bounded, unique and backed by real assets", () => {
  for (const stage of [0,1,2,3,4,5,6] as const) {
    const data=demoEntities(stage);
    assert.equal(data.length,stage >= 2 && stage <= 5 ? 12 : 11);
    assert.equal(new Set(data.map(e=>e.uid)).size,data.length);
    for (const e of data) if (e.asset) {
      assert(ALLOWLISTED_ASSET_IDS.has(e.asset.asset_id));
      assert(existsSync("public/models/"+e.asset.asset_id+".glb"));
    }
    for (const e of data.filter(e=>e.node_name)) assert(data.some(n=>n.kind==="Node"&&n.name===e.node_name));
  }
});
test("simulated lifecycle follows crash, unscheduled replacement, ready", () => {
  assert.equal(podAlert(demoEntities(1).find(e=>e.uid==="pod-api-v1")!),"crash");
  const pending=demoEntities(2).find(e=>e.uid==="pod-api-v2")!;
  assert.equal(podAlert(pending),"pending");
  assert.equal(pending.node_name,undefined);
  assert.equal(demoEntities(2).some(e=>e.uid==="pod-api-v1"),true);
  assert.equal(demoEntities(3).find(e=>e.uid==="pod-api-v2")!.ready,false);
  assert.equal(demoEntities(4).find(e=>e.uid==="pod-api-v2")!.ready,true);
  assert.equal(demoEntities(5).find(e=>e.uid==="pod-api-v1")!.terminating,true);
  assert.equal(demoEntities(6).some(e=>e.uid==="pod-api-v1"),false);
  assert.deepEqual(endIds(4,5),["pod-api-v1"]);
  assert.deepEqual(endIds(3,5),[]);
  assert(stageDelays[3]>=3180 && stageDelays[5]>=2720);
  assert.deepEqual(startIds(2,3),["pod-api-v2"]);
  assert.deepEqual(startIds(0,3),[]);
  assert.equal(nextStage(lastStage),0);
});
test("physical node grouping never invents placement for Pending Pods", () => {
  const data=demoEntities(2);
  const scoped=scopeCityEntities(data,data,"storefront");
  const map=computeCityLayout(scoped,[],null,"node",new LayoutMemory(),true);
  assert(map.islands.some(i=>i.key==="virtual:unscheduled" && i.buildings.some(b=>b.uid==="pod-api-v2")));
  assert(!map.islands.some(i=>i.key.startsWith("node:") && i.buildings.some(b=>b.uid==="pod-api-v2")));
  assert.equal(scoped.some(e=>e.uid==="pod-api-v2"),true);
  assert(!scoped.some(e=>e.namespace==="jobs"));
});
test("release commands use discovery-only and loopback defaults", () => {
  assert(installMethods[0].command.includes("--set agent.enabled=false"));
  assert(installMethods.every(m=>m.command.includes("/v1.1.5/")));
  assert(installMethods[0].command.includes("/v1.1.5/clusterium-1.1.5.tgz"));
  assert(openMap.includes("--address 127.0.0.1"));
});
