"use client";
import { useState, useRef, useEffect } from "react";
import { installMethods, openMap } from "../src/site";
function Command({ command }: { command: string }) {
  const [label, setLabel] = useState("Copy");
  const ref = useRef<HTMLElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => { setLabel("Copy"); return () => clearTimeout(timeout.current); }, [command]);
  async function copy() {
    clearTimeout(timeout.current);
    try { await navigator.clipboard.writeText(command); setLabel("Copied"); }
    catch {
      const selection = window.getSelection();
      if (selection && ref.current) {
        const range = document.createRange(); range.selectNodeContents(ref.current);
        selection.removeAllRanges(); selection.addRange(range);
      }
      setLabel("Selected");
    }
    timeout.current = setTimeout(() => setLabel("Copy"), 1800);
  }
  return <div className="command"><pre tabIndex={0}><code ref={ref}>{command}</code></pre><button onClick={copy} type="button" aria-label="Copy command">{label}</button><span className="sr-only" role="status">{label === "Copied" ? "Command copied" : label === "Selected" ? "Command selected for manual copy" : ""}</span></div>;
}
export function Install() {
  const [method, setMethod] = useState(0);
  const current = installMethods[method];
  return <div className="install-steps">
    <div className="step"><span>01</span><div><h3>Check your context</h3><Command command="kubectl config current-context" /></div></div>
    <div className="step"><span>02</span><div><h3>Choose an installer</h3><div className="install-tabs" role="group" aria-label="Installation methods">{installMethods.map((m, i) => <button type="button" key={m.name} aria-pressed={method === i} onClick={() => setMethod(i)}>{m.name}</button>)}</div><p>{current.description}</p><Command command={current.command} /></div></div>
    <div className="step"><span>03</span><div><h3>Open the map</h3><Command command={openMap} /><p>Open <a href="http://127.0.0.1:8080/">localhost:8080</a> and select Pods → By node.</p></div></div>
  </div>;
}
