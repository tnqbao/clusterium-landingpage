"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState, useEffect, useCallback } from "react";
import type { CityProps } from "../../src/clusterium/City";
import { scopeCityEntities, type GroupMode } from "../../src/clusterium/city-layout";
import type { AssetStyle } from "../../src/clusterium/asset-style";
import { demoEntities, nextStage, startIds, endIds, stageDelays, lastStage, stages, type Stage } from "../../src/demo-fixture";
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
  const [stage, setStage] = useState<Stage>(0);
  const [starts, setStarts] = useState<string[]>([]);
  const [ends, setEnds] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [groupMode, setGroupMode] = useState<GroupMode>("node");
  const [namespace, setNamespace] = useState("");
  const [style, setStyle] = useState<AssetStyle>("detailed");
  const [baseline, setBaseline] = useState(0);
  const entities = useMemo(() => demoEntities(stage), [stage]);
  const pods = entities.filter(e => e.kind === "Pod");
  const matching = useMemo(() => entities.filter(e => !namespace || e.kind === "Node" || e.namespace === namespace), [entities, namespace]);
  const visible = useMemo(() => scopeCityEntities(matching, entities, namespace), [matching, entities, namespace]);
  const selectedEntity = visible.find(e => e.uid === selected);
  const currentPods = visible.filter(e => e.kind === "Pod");
  const changeStage = useCallback((next: Stage) => {
    setStarts(startIds(stage, next)); setEnds(endIds(stage, next)); setStage(next);
    if (next !== stage + 1) setBaseline(n => n + 1);
    if (next === lastStage) setPlaying(false);
    if (selected === "pod-api-v1" && next >= 2) setSelected("pod-api-v2");
    if (selected === "pod-api-v2" && next < 2) setSelected("pod-api-v1");
  }, [stage, selected]);
  useEffect(() => {
    if (!playing || stage === lastStage) return;
    const timer = window.setTimeout(() => changeStage(nextStage(stage)), stageDelays[stage]);
    const pause = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", pause);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", pause); };
  }, [playing, stage, changeStage]);
  function reset() {
    setPlaying(false); setStage(0); setStarts([]); setEnds([]); setSelected(null); setGroupMode("node"); setNamespace(""); setStyle("detailed"); setBaseline(n => n + 1);
  }
  return <main className="demo-page container">
    <div className="demo-heading"><div><p className="eyebrow">Interactive workspace</p><h1>Explore a sample cluster</h1><p>Local simulated data. No Kubernetes connection, credentials, or live telemetry.</p></div><Link className="button secondary" href="/#quick-start">Install Clusterium →</Link></div>
    <section className="workspace-demo" aria-label="Simulated cluster workspace">
      <div className="demo-toolbar">
        <label>Group by <select aria-label="Group by" value={groupMode} onChange={e => {setGroupMode(e.target.value as GroupMode);setSelected(null);}}><option value="node">Node</option><option value="namespace">Namespace</option></select></label>
        <label>Namespace <select aria-label="Namespace" value={namespace} onChange={e=>{setNamespace(e.target.value);setSelected(null);}}><option value="">All namespaces</option><option value="storefront">storefront</option><option value="kube-system">kube-system</option><option value="jobs">jobs</option></select></label>
        <label>Models <select aria-label="Models" value={style} onChange={e=>setStyle(e.target.value as AssetStyle)}><option value="detailed">Detailed</option><option value="simple">Simple</option></select></label>
        <span className="sample-status"><i/> SAMPLE DATA</span>
      </div>
      <div className="demo-grid">
        <div className="demo-canvas" aria-label="3D topology map"><City entities={visible} preferredMode={groupMode} selected={selectedEntity?.uid ?? null} onSelect={setSelected} assetStyle={style} resourceKind="pod" filterKey={namespace} baseline={baseline} podStarts={starts} podEnds={ends} telemetryLive={true} showTraffic={false}/></div>
        <aside className="demo-inspector" aria-label="Resource inspector">
          <p className="inspector-kicker">INSPECTOR / SAMPLE</p>
          {selectedEntity ? <>
            <h2>{selectedEntity.name}</h2>
            <dl><dt>Kind</dt><dd>{selectedEntity.kind}</dd><dt>Namespace</dt><dd>{selectedEntity.namespace ?? "—"}</dd><dt>Node</dt><dd>{selectedEntity.node_name ?? (selectedEntity.kind==="Node" ? selectedEntity.name : "Unscheduled")}</dd><dt>Phase</dt><dd className={selectedEntity.pod_failure ? "crash-text" : ""}>{selectedEntity.terminating ? "Terminating" : selectedEntity.pod_failure ?? selectedEntity.phase ?? "—"}</dd><dt>Ready</dt><dd>{selectedEntity.ready ? "Yes" : "No"}</dd><dt>Visual</dt><dd>{selectedEntity.asset?.product ?? selectedEntity.asset?.asset_id ?? "Node"}</dd></dl>
          </> : <><h2>Inventory</h2><p>Select a building or a resource below.</p></>}
          <div className="inspector-list"><h3>Pods · {currentPods.length}</h3>{currentPods.map(pod => <button type="button" key={pod.uid} aria-pressed={selected === pod.uid} onClick={()=>setSelected(pod.uid)}><span>{pod.name}</span><small className={pod.pod_failure ? "crash-text" : pod.phase === "Pending" ? "pending-text" : ""}>{pod.terminating ? "Terminating" : pod.pod_failure ?? pod.phase}</small></button>)}</div>
        </aside>
      </div>
      <div className="demo-scenario">
        <div><p className="inspector-kicker">POD LIFECYCLE / SIMULATED</p><h3>{stages[stage]}</h3><p role="status">{stageDescription[stage]}</p></div>
        <div className="scenario-controls"><button type="button" className="button primary" onClick={()=>{if (playing) setPlaying(false); else { if(stage === lastStage) changeStage(0); setPlaying(true); }}}>{playing ? "Pause scenario" : stage === lastStage ? "Replay scenario" : "Play scenario"}</button><button type="button" className="button secondary" onClick={()=>{setPlaying(false);changeStage(nextStage(stage));}}>{stage === lastStage ? "Start over" : "Next stage →"}</button><button className="button secondary" onClick={reset}>Reset</button></div>
        <div className="stage-track" aria-label="Simulation stages">{stages.map((name,i)=><button type="button" key={name} aria-current={i===stage ? "step" : undefined} onClick={()=>{setPlaying(false);changeStage(i as Stage);}}><span>{i+1}</span>{name}</button>)}</div>
      </div>
    </section>
    <div className="demo-foot"><p>Fixture: {entities.filter(e=>e.kind==="Node").length} nodes · {pods.length} Pods. Drag to orbit; scroll to zoom. The renderer uses the same GLB catalog and layout code as Clusterium v1.1.2. Traffic is disabled in this simulation.</p><Link href="/">← Back to overview</Link></div>
  </main>;
}
