export default function Section({ title, hint, action, children }) {
  return (
    <section className="sec">
      <div className="sec-head"><div><h2>{title}</h2>{hint && <p className="hint">{hint}</p>}</div>{action}</div>
      {children}
    </section>
  )
}
