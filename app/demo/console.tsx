"use client";
import { useRef, useState, useEffect, type FormEvent } from "react";
import { examples, type DemoResult } from "../../src/demo-kubectl";
export function DemoConsole({execute, busy}:{execute:(command:string)=>DemoResult;busy:boolean}) {
  const [input,setInput]=useState("");
  const [entries,setEntries]=useState<{command:string;result:DemoResult}[]>([]);
  const history=useRef<string[]>([]);
  const position=useRef(0);
  const output=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(output.current) output.current.scrollTop=output.current.scrollHeight;},[entries]);
  function run(command:string) {
    command=command.trim(); if(!command)return;
    const result=execute(command);
    history.current=[...history.current.slice(-39),command];position.current=history.current.length;
    setEntries(prev=>result.clear?[]:[...prev.slice(-19),{command,result}]);setInput("");
  }
  function submit(e:FormEvent){e.preventDefault();run(input);}
  return <section id="demo-terminal" className="demo-console" aria-label="Simulated kubectl terminal">
    <div className="console-heading"><div><p className="inspector-kicker">LOCAL / SIMULATED</p><h3>kubectl playground</h3><p>Run sample commands or type your own. Context: demo · default namespace: storefront. No shell or live cluster.</p></div><div className="console-actions"><a href="#demo-map" className="button secondary">View map ↑</a><button className="button secondary" type="button" onClick={()=>run("clear")}>Clear</button></div></div>
    <div className="console-presets">{examples.map(e=><button key={e.command} type="button" title={e.command} disabled={busy&&e.label==="Restart deployment"} onClick={()=>run(e.command)}>{e.label}<code>{e.command}</code></button>)}</div>
    <div ref={output} className="console-output" role="log" aria-label="Command output" aria-live="polite">{entries.length===0?<p>Choose a command above or type help.</p>:entries.map((e,i)=><div key={i}><div className="console-command">$ {e.command}</div><pre className={e.result.error?"crash-text":undefined}>{e.result.output}</pre></div>)}</div>
    <form onSubmit={submit} className="console-input"><span aria-hidden="true">$</span><input aria-label="kubectl command" value={input} maxLength={512} spellCheck={false} autoComplete="off" placeholder="kubectl get pods -A -o wide" onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();position.current=Math.max(0,Math.min(history.current.length,position.current+(e.key==="ArrowUp"?-1:1)));setInput(history.current[position.current]??"");}}}/><button className="button primary" type="submit">Run</button></form>
  </section>;
}
