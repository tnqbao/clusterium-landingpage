"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CityProps } from "../src/clusterium/City";
import { demoEntities, startIds, endIds, stageDelays, lastStage, type Stage } from "../src/demo-fixture";

const City = dynamic<CityProps>(() => import("../src/clusterium/City"), { ssr: false, loading: () => <Poster/> });
const previewNames = new Set(["postgres-0", "redis-0", "kafka-0", "rabbitmq-0", "minio-0"]);
const steps = [
  { title: "Running", pod: "api-v1", status: "Ready", tone: "ok" },
  { title: "Crash", pod: "api-v1", status: "CrashLoopBackOff", tone: "error" },
  { title: "Pending", pod: "api-v2", status: "Unscheduled", tone: "pending" },
  { title: "Assemble", pod: "api-v2", status: "Crane building", tone: "pending" },
  { title: "Ready", pod: "api-v2", status: "Ready", tone: "ok" },
  { title: "Dismantle", pod: "api-v1", status: "Terminating", tone: "pending" },
  { title: "Recovered", pod: "api-v2", status: "Ready", tone: "ok" },
] as const;

function Poster() {
  return <div className="hero-city-poster"><img src="/media/field-notes-island.webp" alt="Recorded Clusterium sample island and its six workloads" width={924} height={489}/></div>;
}

function Blueprint() {
  return <> <svg className="blueprint-ground" viewBox="0 0 744 530" preserveAspectRatio="none" aria-hidden="true" fill="none">
    <path className="iso-grid" d="M40 440l95 55 535-309M40 400l165 95 465-269M40 360l235 135 395-229M40 320l305 175 325-189M56 473l460-265M126 495l460-265M196 495l460-265"/></svg>
    <svg className="blueprint-lines" viewBox="0 0 744 530" preserveAspectRatio="none" aria-hidden="true" fill="none">
    <g className="blueprint-callout"><text x="35" y="96">POD = BUILDING</text><path d="M35 109h73l67 58"/><circle cx="175" cy="167" r="3"/></g>
    <g className="blueprint-callout callout-two"><path d="M718 443h-61l-44-25"/><circle cx="613" cy="418" r="3"/><text x="718" y="465" textAnchor="end">NODE = ISLAND</text></g>
    <path className="axes" d="M35 488v-28m0 28 24 14m-24-14-20 12"/><text x="39" y="457">Y</text><text x="62" y="513">X</text>
  </svg></>;
}

export function HeroCity() {
  const host = useRef<HTMLDivElement>(null);
  const lifecycle = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [timelineVisible, setTimelineVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [stage, setStage] = useState<Stage>(0);
  const [starts, setStarts] = useState<string[]>([]);
  const [ends, setEnds] = useState<string[]>([]);
  const [baseline, setBaseline] = useState(0);
  const [selected, setSelected] = useState<string | null>("pod-api-v1");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setReduced(mq.matches); if (mq.matches) setPlaying(false); };
    update();
    mq.addEventListener("change", update);
    const updateVisibility = () => setDocumentVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === host.current) {
          setVisible(entry.isIntersecting);
          if (entry.isIntersecting) setMounted(true);
        } else if (entry.target === lifecycle.current) setTimelineVisible(entry.isIntersecting);
      }
    }, { threshold: 0.08 }) : null;
    if (observer && host.current && lifecycle.current) { observer.observe(host.current); observer.observe(lifecycle.current); }
    else { setMounted(true); setVisible(true); setTimelineVisible(true); }
    return () => { observer?.disconnect(); mq.removeEventListener("change", update); document.removeEventListener("visibilitychange", updateVisibility); };
  }, []);

  const entities = useMemo(() => demoEntities(stage)
    .filter(e => e.uid === "node-worker-east" || e.uid.startsWith("pod-api-") || previewNames.has(e.name))
    .map(e => e.kind === "Pod" && e.node_name ? { ...e, node_name: "worker-east" } : e), [stage]);
  const pods = entities.filter(e => e.kind === "Pod");
  const ready = pods.filter(e => e.ready).length;
  const advance = useCallback((next: Stage) => {
    setStarts(startIds(stage, next));
    setEnds(endIds(stage, next));
    if (next !== stage + 1) setBaseline(n => n + 1);
    setStage(next);
    setSelected(value => value?.startsWith("pod-api-") ? (next >= 2 ? "pod-api-v2" : "pod-api-v1") : value);
    if (next === lastStage) setPlaying(false);
  }, [stage]);
  useEffect(() => {
    if (!mounted || (!visible && !timelineVisible) || !documentVisible || reduced || !playing || stage === lastStage) return;
    const timer = window.setTimeout(() => advance((stage + 1) as Stage), stageDelays[stage]);
    return () => window.clearTimeout(timer);
  }, [mounted, visible, timelineVisible, documentVisible, reduced, playing, stage, advance]);

  function togglePlay() {
    if (playing) { setPlaying(false); return; }
    if (stage === lastStage) advance(0);
    setPlaying(true);
  }

  return <>
    <div className="field-hero field-container">
      <div className="field-copy">
        <p className="field-kicker">001 / KUBERNETES TOPOLOGY EXPLORER</p>
        <h1>Kubernetes<br/> <span>in 3D.</span></h1>
        <p className="field-lede">A spatial view of the infrastructure you run.</p>
        <p className="field-description">Explore node placement, identify workloads<br className="desktop-break"/> and follow Pod lifecycle changes.</p>
        <div className="field-actions"><Link href="/demo" className="field-button cobalt">Launch demo <span>→</span></Link><a href="#quick-start" className="field-button outline">Get started <span>→</span></a></div>
        <div className="field-facts"><span><i>01</i> Self-hosted</span><span><i>02</i> Read-only discovery</span><span><i>03</i> No external DB</span></div>
        <p className="field-stack">GO / KUBERNETES / eBPF / THREE.JS</p>
      </div>
      <figure className="hero-city" ref={host}>
        <div className="blueprint">
          <div className="figure-header"><span>FIG. 01 / WORKER NODE</span><span>SAMPLE DATA</span></div>
          <Blueprint/>
          <div className="hero-map" aria-label="Interactive sample topology">
            {mounted && !reduced ? <City presentation="blueprint" autoOrbit={visible && documentVisible && !playing} entities={entities} selected={selected} onSelect={uid => {setSelected(uid);setPlaying(false);}} preferredMode="node" resourceKind="pod" podStarts={starts} podEnds={ends} baseline={baseline} telemetryLive={true} showTraffic={false}/> : <Poster/>}
          </div>
        </div>
        <figcaption className="figure-footer"><span>WORKER-EAST</span><span>{String(pods.length).padStart(2,"0")} PODS</span><span className="ready-count" aria-live="polite">{String(ready).padStart(2,"0")} READY</span><Link href="/demo">Explore map ↗</Link></figcaption>
      </figure>
    </div>
    <section id="lifecycle" className="field-container field-section" ref={lifecycle}>
      <div className="field-heading"><div><p className="field-kicker">002 / THE LIFECYCLE</p><h2>Watch a workload change.</h2></div><p>Interactive crane assembly + dismantling<br/>No live cluster connection.</p></div>
      <div className="city-timeline" aria-label="Preview lifecycle stages">
        {steps.map((step, i) => <button type="button" key={step.title} aria-current={stage === i ? "step" : undefined} onClick={() => {setPlaying(false);advance(i as Stage);}} disabled={!mounted || reduced}>
          <span className="field-kicker">0{i+1}</span><strong>{step.title}</strong><code>{step.pod}</code><span className="step-status" data-tone={step.tone}><i/>{step.status}</span>{i<steps.length-1 && <span className="timeline-arrow" aria-hidden="true">→</span>}
        </button>)}
      </div>
      <div className="timeline-progress" aria-hidden="true"><i style={{width: (stage+1)*100/steps.length+"%"}}/></div>
      <div className="timeline-actions"><button type="button" className="play-scenario" disabled={!mounted || reduced} onClick={togglePlay}>{reduced ? "Reduced motion" : playing ? "Ⅱ PAUSE SCENARIO" : stage === lastStage ? "↻ REPLAY SCENARIO" : "▶ PLAY SCENARIO"}</button><span className="sr-only" role="status">{steps[stage].title}: {steps[stage].status}</span><Link href="/demo">Open interactive demo ↗</Link></div>
      <details className="recorded-demo"><summary>Watch recorded rollout (v1.1.2 · 14 seconds)</summary><video controls playsInline preload="none" poster="/media/rollout-poster.webp" aria-label="Simulated Pod crash, crane assembly and roof-first dismantling recording"><source src="/media/rollout.mp4" type="video/mp4"/></video></details>
    </section>
  </>;
}
