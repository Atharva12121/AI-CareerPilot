export default function SectionIntro({ kicker, title, text }) {
  return (
    <div className="section-intro">
      <span className="eyebrow">{kicker}</span>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
