export default function SectionHeading({ eyebrow, title, description, light = false }) {
  return <div className="max-w-3xl"><p className={`eyebrow ${light ? "text-[#C7A66A]" : "text-[#8A7047]"}`}>{eyebrow}</p><h2 className={`section-title mt-5 ${light ? "text-white" : "text-ink"}`}>{title}</h2>{description && <p className={`mt-6 max-w-xl text-sm leading-7 ${light ? "text-white/60" : "text-muted"}`}>{description}</p>}</div>;
}
