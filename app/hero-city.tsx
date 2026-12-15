"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CityProps } from "../src/clusterium/City";
import { demoEntities, stages, startIds, type Stage } from "../src/demo-fixture";

const City = dynamic<CityProps>(() => import("../src/clusterium/City"), { ssr: false, loading: () => <Poster/> });
const previewNames = new Set(["postgres-0","redis-0","kafka-0","rabbitmq-0","minio-0"]);
const descriptions = [
  "Six sample Pods are running.",
  "The API Pod enters CrashLoopBackOff.",
  "A replacement Pod is waiting for a node.",
  "The new API Pod is scheduled and Ready.",
] as const;

function Poster() {
  return <div className="hero-city-poster"><img src="/media/hero-city.webp" width={1628} height={1000} alt="Recorded sample of Clusterium's 3D workload island" fetchPriority="high"/><span>Recorded preview · sample topology</span></div>;
}

export function HeroCity() {
  const host = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [stage, setStage] = useState<Stage>(0);
  const [starts, setStarts] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>("pod-api-v1");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setReduced(mq.matches); if (mq.matches) setPlaying(false); };
    update();
    mq.addEventListener("change", update);
    const updateVisibility = () => setDocumentVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    const el = host.current;
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setMounted(true);
    }, { threshold: 0.15 }) : null;
    if (observer && el) observer.observe(el);
    else { setMounted(true); setVisible(true); }
    return () => {
      observer?.disconnect();
      mq.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const entities = useMemo(() => demoEntities(stage)
    .filter(e => e.uid === "node-worker-east" || e.uid.startsWith("pod-api-") || previewNames.has(e.name))
    .map(e => e.kind === "Pod" && e.node_name ? {...e, node_name: "worker-east"} : e), [stage]);
  const pods = entities.filter(e => e.kind === "Pod");
  const ready = pods.filter(e => e.ready).length;
  const failed = pods.some(e => e.pod_failure);
  const current = entities.find(e => e.uid === selected);

  const advance = useCallback((next: Stage) => {
    setStarts(startIds(stage, next));
    setStage(next);
    setSelected(value => value?.startsWith("pod-api-") ? (next >= 2 ? "pod-api-v2" : "pod-api-v1") : value);
    if (next === 3) setPlaying(false);
  }, [stage]);
  useEffect(() => {
    if (!mounted || !visible || !documentVisible || reduced || !playing || stage === 3) return;
    const timeout = window.setTimeout(() => advance((stage + 1) as Stage), stage === 0 ? 4500 : 3000);
    return () => window.clearTimeout(timeout);
  }, [mounted, visible, documentVisible, reduced, playing, stage, advance]);

  function togglePlay() {
    if (playing) { setPlaying(false); return; }
    if (stage === 3) { advance(0); }
    setPlaying(true);
  }

  return <div className="hero-city" ref={host}>
    <div className="city-topbar"><div><span className="city-square">▦</span><strong>Topology</strong><span className="city-divider"/> worker-east</div><span className="city-sample"><i/> SIMULATION</span></div>
    <div className="city-metrics">
      <div><span>Node</span><strong>01</strong></div>
      <div><span>Pods</span><strong>{String(pods.length).padStart(2,"0")}</strong></div>
      <div><span>Ready</span><strong className="ready-count">{ready}<small>/{pods.length}</small></strong></div>
      <div className="city-health" data-health={failed ? "failed" : ready < pods.length ? "pending" : "healthy"}><i/>{failed ? "CrashLoopBackOff" : ready < pods.length ? "Pending" : "Healthy"}</div>
    </div>
    <div className="hero-map" aria-label="Interactive sample topology">
      {mounted && !reduced ? <City entities={entities} selected={current?.uid ?? null} onSelect={uid => {setSelected(uid);setPlaying(false);}} preferredMode="node" resourceKind="pod" podStarts={starts} telemetryLive={true} showTraffic={false}/> : <Poster/>}
      <div className="map-caption"><span>01 / WORKLOAD ISLAND</span><span>{mounted && !reduced ? "Drag to explore" : "Recorded sample"}</span></div>
    </div>
    <div className="city-inspect"><span className="city-inspect-label">SELECTED RESOURCE</span><strong>{current?.name ?? "—"}</strong><span className="selected-kind">{current?.asset?.product ?? current?.kind ?? "Pod"}</span><span className="selected-phase">{current?.pod_failure ?? current?.phase ?? "—"}</span></div>
    <div className="city-simulation">
      <div className="city-event"><div><span className="city-inspect-label">POD LIFECYCLE</span><p aria-live="polite">{descriptions[stage]}</p></div><button type="button" className="play-scenario" onClick={togglePlay} disabled={!mounted || reduced}>{reduced ? "Reduced motion" : !mounted ? "Recorded preview" : playing ? "Ⅱ Pause" : stage === 3 ? "↻ Replay" : "▷ Play"}</button></div>
      <div className="city-timeline" aria-label="Preview lifecycle stages">{stages.map((name,i) => <button type="button" key={name} aria-current={stage===i ? "step" : undefined} onClick={() => {setPlaying(false);advance(i as Stage);}} disabled={!mounted || reduced}><span className="timeline-line"/><span>{["Running","Crash","Pending","Ready"][i]}</span></button>)}</div>
    </div>
    <div className="city-footer"><span>Local sample data · no cluster connected</span><Link href="/demo">Open full workspace <span aria-hidden="true">↗</span></Link></div>
  </div>;
}
