"use client";

import type { DraggableProvidedDragHandleProps } from "@hello-pangea/dnd";
import type { RequestDTO } from "@/types";
import { formatElapsed } from "@/lib/domain";

export default function RequestCard({
  request,
  onClick,
  dragHandleProps,
}: {
  request: RequestDTO;
  onClick: () => void;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
}) {
  const isRefused = request.status === "refused";
  const isDone = request.status === "done";
  const isWaiting = request.status === "waiting";

  return (
    <div
      onClick={onClick}
      {...dragHandleProps}
      className="card request-card cursor-pointer px-4 py-3.5"
    >
      <p className="font-display text-[17px] leading-snug tracking-[-0.01em] text-ink">{request.clientName}</p>

      {isRefused ? (
        <p className="mt-1 text-xs text-text-secondary">{request.refusalReason ?? "Причина не указана"}</p>
      ) : (
        <>
          <p className="mt-1 text-xs text-text-secondary">{request.address}</p>
          <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-text">{request.reason}</p>
        </>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {isWaiting && <span className="pill tone-neutral tabular">{formatElapsed(new Date(request.createdAt))}</span>}
        {request.assignedMaster && !isRefused && (
          <span className="pill tone-outline">Мастер · {request.assignedMaster.name}</span>
        )}
        {request.status === "in_progress_complex" && <span className="pill tone-plum">Требует СД</span>}
        {isDone && request.amountRecorded !== null && (
          <span className="pill tone-moss tabular">{request.amountRecorded.toLocaleString("ru-RU")} ₽</span>
        )}
        {isRefused && <span className="pill tone-clay">Закрыто</span>}
      </div>
    </div>
  );
}
