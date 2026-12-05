"use client";

export default function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-paper/85 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-y-auto border border-hair bg-surface-card p-6 md:p-8 ${
          wide ? "max-w-2xl" : "max-w-md"
        }`}
      >
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-hair pb-4">
          <h2 className="font-display text-2xl leading-tight tracking-[-0.02em] text-ink">{title}</h2>
          <button onClick={onClose} className="link-ink shrink-0 pt-1.5 text-sm text-text-secondary hover:text-ink">
            Закрыть
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
