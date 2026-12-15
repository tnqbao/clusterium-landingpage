export function FeatureVisual({ kind }: { kind: "nodes" | "models" | "lifecycle" | "traffic" }) {
  if (kind === "nodes") return <div className="feature-visual node-visual" aria-hidden="true">
    <div className="visual-label">NODE / NAMESPACE</div>
    <div className="mini-nodes"><div><span>worker-east</span><div className="mini-pods"><i/><i/><i/></div></div><div><span>worker-west</span><div className="mini-pods"><i/><i/></div></div></div>
    <div className="mini-namespace"><i/> storefront <i/> jobs</div>
  </div>;
  if (kind === "models") return <div className="feature-visual model-visual" aria-hidden="true">
    <div className="visual-label">ASSET CLASSIFICATION</div>
    {["PostgreSQL","RabbitMQ","Redis"].map((name,i)=><div className="model-row" key={name}><span className={"model-cube cube-"+i}>◇</span><span>{name}</span><code>{["database","message-broker","cache"][i]}</code></div>)}
  </div>;
  if (kind === "lifecycle") return <div className="feature-visual lifecycle-visual" aria-hidden="true">
    <div className="visual-label">POD LIFECYCLE</div><div className="lifecycle-track"><div><i/> Running</div><div><i/> Crash</div><div><i/> Pending</div><div><i/> Ready</div></div><div className="lifecycle-event"><span>api-v1 → api-v2</span><code>replacement</code></div>
  </div>;
  return <div className="feature-visual traffic-visual" aria-hidden="true"><div className="visual-label">PASSIVE OBSERVATION</div><div className="traffic-route"><div>Pod A<small>source</small></div><span><i/></span><div>Pod B<small>destination</small></div></div><div className="traffic-meta"><code>TCP / UDP</code><span>metadata only</span></div></div>;
}
