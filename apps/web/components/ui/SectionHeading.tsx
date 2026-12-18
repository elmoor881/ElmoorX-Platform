import Reveal from "@/components/Reveal";

export default function SectionHeading({
  chip,
  title,
  highlight,
  description,
  center = true,
  align = "center",
}: {
  chip?: string;
  title: string;
  highlight?: string;
  description?: string;
  center?: boolean;
  align?: "center" | "start";
}) {
  void center;
  const isCenter = align === "center";
  return (
    <Reveal className={`${isCenter ? "text-center max-w-2xl mx-auto" : "max-w-2xl"}`}>
      {chip && (
        <span className="chip mb-3 !text-primary !border-[color-mix(in_srgb,var(--primary)_35%,transparent)] !bg-[var(--primary-soft)]">
          {chip}
        </span>
      )}
      <h2 className="text-[1.65rem] sm:text-[2rem] font-black text-content leading-[1.35]">
        {title} {highlight && <span className="text-gradient">{highlight}</span>}
      </h2>
      {description && <p className="mt-3 text-muted leading-7 text-[14.5px]">{description}</p>}
    </Reveal>
  );
}
