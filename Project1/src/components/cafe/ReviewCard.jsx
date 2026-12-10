export default function ReviewCard({ review }) {
  return (
    <article className="review">
      <div className="review-top"><strong>{review.name}</strong><span className="meta">★ {review.rating}</span></div>
      <p>{review.text}</p>
      <p className="fine">Sample review</p>
    </article>
  )
}
