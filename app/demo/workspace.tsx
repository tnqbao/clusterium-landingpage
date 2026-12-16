"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState, useEffect, useReducer, useRef } from "react";
import type { CityProps } from "../../src/clusterium/City";
import { scopeCityEntities, type GroupMode } from "../../src/clusterium/city-layout";
import type { AssetStyle } from "../../src/clusterium/asset-style";
import { demoEntities, nextStage, stageDelays, lastStage, stages, type Stage } from "../../src/demo-fixture";
import { initialSession, sessionReducer } from "../../src/demo-session";
import { runDemoCommand, namespaces, type DemoResult } from "../../src/demo-kubectl";
import { DemoConsole } from "./console";
const City = dynamic<CityProps>(() => import("../../src/clusterium/City"), {
  ssr: false, loading: () => <div className="demo-loading" role="status">Loading 3D workspace…</div>,
});
const stageDescription = [
  "All sample Pods are running.",
  "api-v1 enters CrashLoopBackOff. Select the red alert to inspect it.",
  "api-v2 is Pending and has not been assigned to a node. The old Pod remains.",
  "api-v2 is scheduled. A crane assembles its building from the staging area.",
  "The replacement is Ready; both Pods are still present.",
  "api-v1 terminates. The crane removes building sections roof-first.",
  "The old Pod is removed; the replacement remains Ready.",
];
export function DemoWorkspace() {
  const [session, dispatch] = useReducer(sessionReducer, initialSession);
  const {stage, starts, ends, playing, settling, baseline, revision, scenario} = session;
  const [selected, setSelected] = useState<string | null>(null);
  const [groupMode, setGroupMode] = useState<GroupMode>("node");
  const [namespace, setNamespace] = useState("");
  const [node, setNode] = useState("");
  const [style, setStyle] = useState<AssetStyle>("detailed");
  const entities = useMemo(() => demoEntities(stage, scenario), [stage, scenario]);
  const pods = entities.filter(e => e.kind === "Pod");
  const matching = useMemo(() => entities.filter(e => e.kind === "Node" ? !node || e.name === node : (!namespace || e.namespace === namespace) && (!node || e.node_name === node)), [entities, namespace, node]);
  const visible = useMemo(() => scopeCityEntities(matching, entities, namespace, !!node), [matching, entities, namespace, node]);
  const selectedEntity = visible.find(e => e.uid === selected);
  const currentPods = visible.filter(e => e.kind === "Pod");
  const stageName = scenario === "restart" && stage === 1 ? "Restart requested" : stages[stage];
  useEffect(() => {
    if ((!playing && !settling) || stage === lastStage) return;
    const timer = window.setTimeout(() => dispatch({type:"tick",revision}), stageDelays[stage]);
    return () => clearTimeout(timer);
  }, [playing, settling, stage, revision]);
  useEffect(() => {
    const pause = () => { if (document.hidden) dispatch({type:"pause"}); };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  const previousStage=useRef(stage);
  useEffect(() => {
    const changed=previousStage.current!==stage;previousStage.current=stage;
    if(selected === "pod-api-v1" && stage >= 2 && !entities.some(e=>e.uid===selected)) setSelected("pod-api-v2");
    else if(changed && selected === "pod-api-v1" && stage === 2) setSelected("pod-api-v2");
    else if(selected === "pod-api-v2" && stage < 2) setSelected("pod-api-v1");
  }, [stage, selected, entities]);
  function changeStage(next: Stage) { dispatch({type:"step",stage:next}); }
  function changeScope(nextNamespace:string,nextNode:string) {
    if(nextNamespace===namespace && nextNode===node) return;
    setNamespace(nextNamespace); setNode(nextNode); setSelected(null); dispatch({type:"scope"});
  }
  function execute(command:string):DemoResult {
    const result=runDemoCommand(command,entities,stage,scenario,playing);
    if(result.restart) {
      if(settling) return {output:"error: Wait for the current crane animation to finish, or Reset.",error:true};
      setNamespace("storefront");setNode("");setGroupMode("namespace");setSelected(null);dispatch({type:"restart"});
      document.getElementById("demo-map")?.scrollIntoView({block:"start",behavior:"auto"});
    } else if(result.filter) {
      changeScope(result.filter.namespace,result.filter.node);
      setGroupMode(result.filter.node || !result.filter.namespace ? "node" : "namespace");
      if(result.select) setSelected(result.select);
    }
    return result;
  }
  function reset() {
    dispatch({type:"reset"});setSelected(null);setGroupMode("node");setNamespace("");setNode("");setStyle("detailed");
  }
  return <main className="demo-page field-container">
    <div className="demo-heading"><div><p className="field-kicker">INTERACTIVE WORKSPACE / 01</p><h1>Explore a sample cluster</h1><p>Local simulated data. No Kubernetes connection, credentials, or live telemetry. Try the kubectl playground below the map.</p></div><a className="field-button outline" href="#demo-terminal">Open kubectl terminal ↓</a></div>
    <section className="workspace-demo" aria-label="Simulated cluster workspace">
      <div className="demo-toolbar">
        <label>Group by <select aria-label="Group by" value={groupMode} onChange={e => {setGroupMode(e.target.value as GroupMode);setSelected(null);dispatch({type:"scope"});}}><option value="node">Node</option><option value="namespace">Namespace</option></select></label>
        <label>Namespace <select aria-label="Namespace" value={namespace} onChange={e=>changeScope(e.target.value,node)}><option value="">All namespaces</option>{namespaces.map(n=><option key={n} value={n}>{n}</option>)}</select></label>
        <label>Node <select aria-label="Node filter" value={node} onChange={e=>changeScope(namespace,e.target.value)}><option value="">All nodes</option>{entities.filter(e=>e.kind==="Node").map(n=><option key={n.uid} value={n.name}>{n.name}</option>)}</select></label>
        <label>Models <select aria-label="Models" value={style} onChange={e=>{setStyle(e.target.value as AssetStyle);dispatch({type:"scope"});}}><option value="detailed">Detailed</option><option value="simple">Simple</option></select></label>
        <span className="sample-status"><i/> SAMPLE DATA</span>
      </div>
      <div className="demo-grid">
        <div id="demo-map" className="demo-canvas" aria-label="3D topology map"><City entities={visible} preferredMode={groupMode} selected={selectedEntity?.uid ?? null} onSelect={setSelected} assetStyle={style} resourceKind="pod" filterKey={namespace+"|"+node} baseline={baseline} podStarts={starts} podEnds={ends} telemetryLive={true} showTraffic={false} syncScene={true} presentation="blueprint"/></div>
        <aside className="demo-inspector" aria-label="Resource inspector">
          <p className="inspector-kicker">INSPECTOR / SAMPLE</p>
          {selectedEntity ? <>
            <h2>{selectedEntity.name}</h2>
            <dl><dt>Kind</dt><dd>{selectedEntity.kind}</dd><dt>Namespace</dt><dd>{selectedEntity.namespace ?? "—"}</dd><dt>Node</dt><dd>{selectedEntity.node_name ?? (selectedEntity.kind==="Node" ? selectedEntity.name : "Unscheduled")}</dd><dt>Phase</dt><dd className={selectedEntity.pod_failure ? "crash-text" : ""}>{selectedEntity.terminating ? "Terminating" : selectedEntity.pod_failure ?? selectedEntity.phase ?? "—"}</dd><dt>Ready</dt><dd>{selectedEntity.ready && !selectedEntity.terminating ? "Yes" : "No"}</dd><dt>Visual</dt><dd>{selectedEntity.asset?.product ?? selectedEntity.asset?.asset_id ?? "Node"}</dd></dl>
          </> : <><h2>Inventory</h2><p>Select a building or a resource below.</p></>}
          <div className="inspector-list"><h3>Pods · {currentPods.length}</h3>{currentPods.map(pod => <button type="button" key={pod.uid} aria-pressed={selected === pod.uid} onClick={()=>setSelected(pod.uid)}><span>{pod.name}</span><small className={pod.pod_failure ? "crash-text" : pod.phase === "Pending" ? "pending-text" : ""}>{pod.terminating ? "Terminating" : pod.pod_failure ?? pod.phase}</small></button>)}</div>
        </aside>
      </div>
      <div className="demo-scenario">
        <div><p className="inspector-kicker">POD LIFECYCLE / SIMULATED</p><h3>{stageName}</h3><p role="status">{scenario==="restart"&&stage===1?"Restart requested. The old Pod remains Ready until its replacement is available.":stageDescription[stage]}{settling?" Animation in progress.":""}</p></div>
        <div className="scenario-controls"><button type="button" className="button primary" onClick={()=>dispatch({type:"toggle"})}>{playing ? "Pause scenario" : stage === lastStage ? "Replay scenario" : "Play scenario"}</button><button type="button" className="button secondary" disabled={settling} onClick={()=>changeStage(nextStage(stage))}>{stage === lastStage ? "Start over" : "Next stage →"}</button><button className="button secondary" onClick={reset}>Reset</button></div>
        <div className="stage-track" aria-label="Simulation stages">{stages.map((name,i)=><button type="button" key={name} aria-current={i===stage ? "step" : undefined} disabled={settling} onClick={()=>changeStage(i as Stage)}><span>{i+1}</span>{scenario==="restart"&&i===1?"Restart requested":name}</button>)}</div>
      </div>
      <DemoConsole execute={execute} busy={settling}/>
    </section>
    <div className="demo-foot"><p>Fixture: {entities.filter(e=>e.kind==="Node").length} nodes · {pods.length} Pods. Drag to orbit; scroll to zoom. The renderer uses the same GLB catalog and layout code as Clusterium v1.1.2. Traffic is disabled in this simulation.</p><Link href="/">← Back to overview</Link></div>
  </main>;
}
