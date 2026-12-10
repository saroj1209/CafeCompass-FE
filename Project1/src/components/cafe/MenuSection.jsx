export default function MenuSection({ section }) {
  return (
    <div className="menu-sec">
      <h3>{section.category}</h3>
      <ul>{section.items.map((i) => <li key={i.name}><span>{i.name}</span><span className="dots" /><span>₹{i.price}</span></li>)}</ul>
    </div>
  )
}
