export default function PageHeader({
  title,
  eyebrow,
  action,
}: {
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-5 border-b border-hair pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className={`font-display text-4xl leading-none tracking-[-0.03em] text-ink md:text-5xl ${eyebrow ? "mt-3" : ""}`}>
          {title}
        </h1>
      </div>
      {action}
    </header>
  );
}
