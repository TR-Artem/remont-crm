"use client";

export default function Modal({
  open,
  onClose,
  title,
  children,
  wide,
  variant,
  headerExtra,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
  /** card — компактная тёмная карточка клиента с собственной палитрой (см. .client-card) */
  variant?: "card";
  /** Элементы справа от заголовка, например статус заявки */
  headerExtra?: React.ReactNode;
}) {
  if (!open) return null;
  const card = variant === "card";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-paper/85 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] w-full overflow-y-auto border border-hair bg-surface-card ${
          wide ? "max-w-2xl" : "max-w-md"
        } ${card ? "client-card p-5 md:p-6" : "p-6 md:p-8"}`}
      >
        <div
          className={`flex items-start justify-between gap-4 border-b border-hair ${
            card ? "mb-4 pb-3" : "mb-6 pb-4"
          }`}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
            <h2 className={`font-display leading-tight tracking-[-0.02em] text-ink ${card ? "text-xl" : "text-2xl"}`}>
              {title}
            </h2>
            {headerExtra}
          </div>
          {card ? (
            <button
              onClick={onClose}
              aria-label="Закрыть карточку"
              className="shrink-0 font-display text-2xl leading-none text-text-secondary transition-colors hover:text-ink"
            >
              ×
            </button>
          ) : (
            <button onClick={onClose} className="link-ink shrink-0 pt-1.5 text-sm text-text-secondary hover:text-ink">
              Закрыть
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
