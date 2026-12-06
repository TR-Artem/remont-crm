"use client";

import { useState, useEffect, useRef } from "react";
import type { RequestDTO, AdSourceDTO, MasterDTO } from "@/types";
import {
  STATUSES,
  STATUS_LABELS,
  STATUS_COLORS,
  CLOSING_STATUSES,
  EDIT_WINDOW_MS,
  CLOSE_EDIT_WINDOW_MS,
  type Role,
  type Status,
} from "@/lib/domain";
import EditWindowBadge from "@/components/EditWindowBadge";
import Modal from "@/components/Modal";

/** Текущее время как состояние, обновляемое через эффект — не вызываем Date.now() напрямую в теле рендера. */
function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

const NON_CLOSING_STATUSES = STATUSES.filter((s) => !CLOSING_STATUSES.includes(s));

export default function ClientCardModal({
  request,
  sources,
  masters,
  role,
  onClose,
  onSaved,
  onRequestCloseFlow,
  onRequestDelete,
}: {
  request: RequestDTO | null; // null = создание новой заявки
  sources: AdSourceDTO[];
  masters: MasterDTO[];
  role: Role;
  onClose: () => void;
  onSaved: () => void;
  onRequestCloseFlow: (req: RequestDTO) => void;
  onRequestDelete: (req: RequestDTO) => void;
}) {
  const isCreate = request === null;
  const [clientName, setClientName] = useState(request?.clientName ?? "");
  const [phone, setPhone] = useState(request?.phone ?? "");
  const [address, setAddress] = useState(request?.address ?? "");
  const [reason, setReason] = useState(request?.reason ?? "");
  const [sourceId, setSourceId] = useState(request?.sourceId ?? "");
  const [assignedMasterId, setAssignedMasterId] = useState(request?.assignedMasterId ?? "");
  const [visitDatetime, setVisitDatetime] = useState(
    request?.visitDatetime ? request.visitDatetime.slice(0, 16) : ""
  );
  const [status, setStatus] = useState<Status>(request?.status ?? "waiting");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const now = useNow();

  // Поле причины растёт вместе с текстом, но не длиннее трёх строк
  useEffect(() => {
    const el = reasonRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 76)}px`;
  }, [reason]);

  const createdAt = request ? new Date(request.createdAt) : null;
  const basicFieldsEditable =
    isCreate ||
    role === "director" ||
    role === "regional_director" ||
    (role === "callcenter" && !request!.closedAt && now - createdAt!.getTime() < EDIT_WINDOW_MS);
  const isClosed = !!request?.closedAt;
  const canEditSource = isCreate || role === "callcenter" || !isClosed;
  const canMoveStatus = !isCreate && !isClosed && ["callcenter", "admin", "director", "regional_director"].includes(role);

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      if (isCreate) {
        const res = await fetch("/api/requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clientName,
            phone,
            address,
            reason,
            sourceId,
            assignedMasterId: assignedMasterId || null,
            visitDatetime: visitDatetime || null,
          }),
        });
        if (!res.ok) throw new Error((await res.json()).error?.formErrors?.join(", ") || "Не удалось создать заявку");
      } else {
        const res = await fetch(`/api/requests/${request!.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(basicFieldsEditable ? { clientName, phone, address, reason } : {}),
            assignedMasterId: assignedMasterId || null,
            visitDatetime: visitDatetime || null,
            sourceId,
          }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error?.formErrors?.join(", ") || data.error || "Не удалось сохранить");
        }
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка");
    } finally {
      setSaving(false);
    }
  }

  // Статус меняется одним кликом и сохраняется сразу, как перетаскивание на канбане
  async function handleStatusChange(next: Status) {
    if (next === status || !canMoveStatus) return;
    const prev = status;
    setStatus(next);
    setError(null);
    const res = await fetch(`/api/requests/${request!.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      setStatus(prev);
      const data = await res.json().catch(() => null);
      setError(typeof data?.error === "string" ? data.error : "Не удалось изменить статус");
      return;
    }
    onSaved();
  }

  const canClose = !isCreate && !isClosed && ["admin", "director", "regional_director"].includes(role);
  const canDelete =
    !isCreate &&
    !isClosed &&
    (role === "director" || role === "regional_director" || (role === "callcenter" && basicFieldsEditable));
  const closeEditWindowOpen =
    isClosed &&
    request?.closedAt &&
    (role === "director" || role === "regional_director") &&
    now - new Date(request.closedAt).getTime() < CLOSE_EDIT_WINDOW_MS;

  const headerStatus = isClosed ? (request!.closeStatus === "refused" ? "refused" : "done") : status;
  const headerColor = STATUS_COLORS[headerStatus];

  const header = !isCreate ? (
    <>
      <span className="pill" style={{ backgroundColor: headerColor.bg, color: headerColor.text }}>
        {STATUS_LABELS[headerStatus]}
      </span>
      {isClosed ? (
        closeEditWindowOpen ? (
          <EditWindowBadge
            deadline={new Date(new Date(request!.closedAt!).getTime() + CLOSE_EDIT_WINDOW_MS)}
            availableLabel="Осталось на правку:"
            expiredLabel="Окно на правку истекло"
          />
        ) : (
          <span className="pill" style={{ backgroundColor: "var(--muted)", color: "var(--text-2)" }}>
            Правка недоступна
          </span>
        )
      ) : role === "callcenter" ? (
        <EditWindowBadge deadline={new Date(createdAt!.getTime() + EDIT_WINDOW_MS)} />
      ) : null}
    </>
  ) : null;

  return (
    <Modal
      open
      onClose={onClose}
      title={isCreate ? "Новая заявка" : "Карточка клиента"}
      wide
      variant="card"
      headerExtra={header}
    >
      <div className="space-y-3">
        {/* Блок 1 — клиент: имя, телефон, адрес и быстрые действия */}
        <section className="border border-hair p-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="cc-name">Имя клиента</label>
              <input
                id="cc-name"
                className="field-value text-base"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                disabled={!basicFieldsEditable}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cc-phone">Телефон</label>
              <div className="flex items-center gap-2">
                <input
                  id="cc-phone"
                  className="field-value"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={!basicFieldsEditable}
                  required
                />
                {phone && (
                  <>
                    <a href={`tel:${phone}`} className="btn-outline-sm shrink-0">
                      Позвонить
                    </a>
                    <CopyButton value={phone} label="телефон" />
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="mt-3">
            <label className="field-label" htmlFor="cc-address">Адрес</label>
            <div className="flex items-center gap-2">
              <input
                id="cc-address"
                className="field-value"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={!basicFieldsEditable}
                required
              />
              {address && <CopyButton value={address} label="адрес" />}
            </div>
          </div>
        </section>

        {/* Блок 2 — заявка и исполнение */}
        <section className="border border-hair p-3.5">
          <label className="field-label" htmlFor="cc-reason">Причина звонка / описание проблемы</label>
          <textarea
            id="cc-reason"
            ref={reasonRef}
            rows={2}
            className="w-full resize-none border border-hair bg-transparent px-3 py-2 text-sm leading-snug text-ink placeholder:text-text-muted focus:border-accent focus:outline-none disabled:text-text-muted"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={!basicFieldsEditable}
            required
          />
          {!basicFieldsEditable && !isCreate && (
            <p className="mt-1 text-xs text-text-muted">Правка недоступна: прошло больше 24 часов с создания.</p>
          )}

          <div className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="cc-visit">Дата и время выезда</label>
              <input
                id="cc-visit"
                type="datetime-local"
                className="field-value"
                value={visitDatetime}
                onChange={(e) => setVisitDatetime(e.target.value)}
                disabled={isClosed}
              />
            </div>

            <div>
              <p className="field-label">Статус заявки</p>
              {isCreate ? (
                <p className="pt-1.5 text-sm text-text-secondary">Новая заявка получит статус «В ожидании»</p>
              ) : (
                <div className="flex flex-wrap gap-1.5 pt-0.5" role="group" aria-label="Статус заявки">
                  {NON_CLOSING_STATUSES.map((s) => {
                    const active = s === status;
                    const c = STATUS_COLORS[s];
                    return (
                      <button
                        key={s}
                        type="button"
                        className="status-tab"
                        aria-pressed={active}
                        disabled={isClosed || !canMoveStatus}
                        onClick={() => handleStatusChange(s)}
                        style={
                          active
                            ? { backgroundColor: c.bg, color: c.text, boxShadow: "none" }
                            : undefined
                        }
                      >
                        {STATUS_LABELS[s]}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="field-label" htmlFor="cc-master">Назначенный мастер</label>
              <select
                id="cc-master"
                className="field-value"
                value={assignedMasterId}
                onChange={(e) => setAssignedMasterId(e.target.value)}
                disabled={isClosed}
              >
                <option value="">— не назначен —</option>
                {masters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="cc-source">Источник рекламы</label>
              <select
                id="cc-source"
                className="pill-select"
                style={{ backgroundColor: "var(--ochre-bg)", color: "var(--ochre-text)" }}
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                disabled={!canEditSource}
                required
              >
                <option value="">— выберите источник —</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {role === "callcenter" && (
                <p className="mt-1 text-xs text-text-muted">Список вариантов ведёт администратор</p>
              )}
            </div>
          </div>
        </section>

        {isClosed && (
          <section className="border border-hair p-3.5 text-sm">
            <p className="field-label mb-1.5">Закрытие заявки</p>
            {request!.closeStatus === "refused" ? (
              <p className="text-text-secondary">Причина отказа: {request!.refusalReason ?? "не указана"}</p>
            ) : (
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-text-secondary">
                <span>Сумма: <span className="tabular text-ink">{request!.amountFull?.toLocaleString("ru-RU")} ₽</span></span>
                <span>В кассу: <span className="tabular text-ink">{request!.amountRecorded?.toLocaleString("ru-RU")} ₽</span></span>
              </div>
            )}
            {request!.documents.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {request!.documents.map((d) => (
                  <a key={d.id} href={d.fileUrl} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={d.fileUrl}
                      alt="Документ"
                      className="h-14 w-14 border border-hair object-cover transition-opacity hover:opacity-80"
                    />
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        {error && <div className="border border-danger px-3 py-2 text-sm text-danger">{error}</div>}

        {/* Футер: главное действие слева, опасное — справа и почти незаметное */}
        <div className="flex flex-wrap items-center gap-2 border-t border-hair pt-4">
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Сохраняем…" : "Сохранить"}
          </button>
          {canClose && (
            <button className="btn-outline" onClick={() => onRequestCloseFlow(request!)}>
              Закрыть заявку
            </button>
          )}
          {closeEditWindowOpen && (
            <button className="btn-outline" onClick={() => onRequestCloseFlow(request!)}>
              Изменить закрытие
            </button>
          )}
          {canDelete && (
            <button className="btn-ghost-danger ml-auto" onClick={() => onRequestDelete(request!)}>
              Удалить заявку
            </button>
          )}
        </div>

        {!isCreate && (role === "callcenter" || role === "master") && (
          <p className="text-xs text-text-muted">
            Колл-центр меняет имя, адрес и причину только первые 24 часа после создания заявки.
          </p>
        )}
      </div>
    </Modal>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // буфер недоступен (например, без HTTPS): кнопка просто ничего не делает
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Копировать ${label}`}
      className="btn-outline-sm shrink-0"
    >
      {copied ? "Скопировано" : "Копировать"}
    </button>
  );
}
