import { STATUS_COLORS, STATUS_LABELS, type Status } from "@/lib/domain";

export default function StatusBadge({ status }: { status: Status }) {
  const c = STATUS_COLORS[status];
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: c.text }}>
      <span aria-hidden className="inline-block h-2 w-2" style={{ backgroundColor: c.text }} />
      {STATUS_LABELS[status]}
    </span>
  );
}
