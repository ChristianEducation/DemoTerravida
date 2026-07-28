"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Clock3, Leaf, Minus, Plus } from "lucide-react";
import { FlowGuard } from "@/components/flow-guard";
import { PortalShell } from "@/components/portal-shell";
import { DEMO_TODAY, students } from "@/data/demo-data";
import { formatCLP, formatLongDate } from "@/lib/format";
import { bookingBlockReason } from "@/lib/booking";
import { useDemo } from "@/store/demo-store";
import type { MenuDay, ReservationMode } from "@/types";

const modes: { id: ReservationMode; label: string }[] = [
  { id: "diario", label: "Diario" },
  { id: "semanal", label: "Semanal" },
  { id: "mensual", label: "Mensual" },
];

export default function ReservationPage() {
  const {
    selectedStudentId,
    selectedMode,
    selectedWeekIndex,
    selectedDates,
    reservations,
    menus,
    config,
    selectMode,
    selectWeek,
    toggleDate,
  } = useDemo();
  const student = students.find((item) => item.id === selectedStudentId);

  if (!student) return <PortalShell step={2}><FlowGuard /></PortalShell>;

  const unitPrice = config.dailyPrice;
  const total = selectedDates.length * unitPrice;
  const reservedDates = reservations
    .filter((reservation) => reservation.studentId === student.id)
    .map((reservation) => reservation.date);

  const allDays = menus.flatMap((week) => week.days);
  const week = menus[selectedWeekIndex];
  const visibleDays: MenuDay[] =
    selectedMode === "semanal" ? week.days : allDays;

  return (
    <PortalShell step={2}>
      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="eyebrow">Reserva</span>
          <h1 className="display-font mt-2 text-[1.55rem] font-bold leading-none tracking-[-0.02em] sm:text-[1.75rem]">Elige tu modalidad y días</h1>
          <p className="mt-3 mb-0 text-[var(--muted)]"><strong className="text-[var(--ink)]">{student.name}</strong> · {student.course}</p>
        </div>
        <div className="flex min-h-11 rounded-xl bg-[oklch(94%_0.014_110)] p-1" role="group" aria-label="Modalidad de reserva">
          {modes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`flex-1 rounded-lg px-4 text-xs font-extrabold transition-colors sm:px-5 ${selectedMode === mode.id ? "bg-[var(--paper)] text-[var(--navy-dark)] shadow-sm" : "text-[var(--muted)]"}`}
              onClick={() => selectMode(mode.id)}
              aria-pressed={selectedMode === mode.id}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {selectedMode === "semanal" && (
        <div className="mb-5 flex items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-1.5">
          <button type="button" className="btn-quiet px-3" disabled={selectedWeekIndex === 0} onClick={() => selectWeek(selectedWeekIndex - 1)} aria-label="Semana anterior">
            <ArrowLeft size={17} /> <span className="hidden sm:inline">Anterior</span>
          </button>
          <strong className="px-2 text-center text-sm">{week.label}</strong>
          <button type="button" className="btn-quiet px-3" disabled={selectedWeekIndex === menus.length - 1} onClick={() => selectWeek(selectedWeekIndex + 1)} aria-label="Semana siguiente">
            <span className="hidden sm:inline">Siguiente</span> <ArrowRight size={17} />
          </button>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_19rem]">
        <section className="grid gap-3" aria-label="Días disponibles">
          {visibleDays.map((day) => {
            const selected = selectedDates.includes(day.date);
            const alreadyReserved = reservedDates.includes(day.date);
            const block = alreadyReserved ? null : bookingBlockReason(day.date, DEMO_TODAY, config);
            const disabled = alreadyReserved || block !== null;
            return (
              <article
                key={day.date}
                className={`overflow-hidden rounded-xl border p-4 transition-colors duration-150 sm:grid sm:grid-cols-[8rem_1fr_auto] sm:items-center sm:gap-5 sm:p-4 ${
                  selected
                    ? "border-[var(--navy)] bg-[var(--navy-soft)]"
                    : disabled
                      ? "border-[var(--line)] bg-[oklch(96%_0.008_100)] opacity-70"
                      : "border-[var(--line)] bg-[var(--paper)] hover:border-[var(--line-accent)]"
                }`}
              >
                <div>
                  <p className="mb-0.5 text-[0.65rem] font-extrabold uppercase tracking-[0.1em] text-[var(--terra)]">{day.dayName}</p>
                  <p className="mb-0 text-sm text-[var(--muted)]">{formatLongDate(day.date).replace(`${day.dayName} `, "")}</p>
                </div>
                <div className="my-3 border-y border-[color:var(--navy)]/10 py-3 sm:my-0 sm:border-y-0 sm:border-l sm:py-0 sm:pl-5">
                  <p className="mb-1 font-bold">{day.main}</p>
                  <p className="mb-1 flex items-center gap-1.5 text-sm text-[var(--pine)]"><Leaf size={13} aria-hidden="true" /> {day.vegetarian}</p>
                  <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">{[...day.sides, day.dessert].join(" · ")}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 sm:mt-0 sm:min-w-40 sm:flex-col sm:items-stretch">
                  <strong className="text-sm tabular-nums sm:text-center">{formatCLP(unitPrice)}</strong>
                  <button
                    type="button"
                    className={selected ? "btn-secondary" : "btn-primary"}
                    onClick={() => toggleDate(day.date)}
                    aria-pressed={selected}
                    disabled={disabled}
                  >
                    {alreadyReserved ? (
                      <><Check size={16} /> Reservado</>
                    ) : block === "past" ? (
                      "Ya pasó"
                    ) : block === "cutoff" ? (
                      <><Clock3 size={16} /> Corte superado</>
                    ) : selected ? (
                      <><Minus size={16} /> Quitar</>
                    ) : (
                      <><Plus size={16} /> Agregar</>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        <aside className="surface rounded-2xl p-4 xl:sticky xl:top-5" aria-label="Resumen del pedido">
          <p className="eyebrow mb-2">Tu pedido</p>
          <h2 className="display-font mb-0.5 text-lg font-bold">{student.name}</h2>
          <p className="text-sm text-[var(--muted)]">{student.course}</p>
          <div className="my-4 border-y border-[var(--line)] py-3">
            {selectedDates.length === 0 ? (
              <p className="mb-0 text-sm leading-relaxed text-[var(--muted)]">Agrega uno o más días para continuar.</p>
            ) : (
              <ul className="grid gap-2 p-0 text-sm">
                {selectedDates.map((date) => (
                  <li key={date} className="flex justify-between gap-3">
                    <span>{formatLongDate(date).replace(" de octubre", " oct")}</span>
                    <span className="tabular-nums">{formatCLP(unitPrice)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex items-end justify-between gap-3">
            <div><p className="mb-0.5 text-xs font-bold text-[var(--muted)]">{selectedDates.length} {selectedDates.length === 1 ? "almuerzo" : "almuerzos"}</p><strong>Total</strong></div>
            <strong className="display-font text-xl font-bold tabular-nums">{formatCLP(total)}</strong>
          </div>
          {selectedDates.length > 0 ? (
            <Link href="/apoderado/pago" className="btn-primary mt-4 w-full">Continuar al pago <ArrowRight size={17} /></Link>
          ) : (
            <button type="button" className="btn-primary mt-4 w-full" disabled>Selecciona tus días</button>
          )}
          <Link href="/apoderado" className="btn-quiet mt-2 w-full"><ArrowLeft size={16} /> Cambiar estudiante</Link>
        </aside>
      </div>
    </PortalShell>
  );
}
