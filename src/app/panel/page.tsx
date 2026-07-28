"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Plus,
  Search,
  UserRoundPlus,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { PanelHeader } from "@/components/panel-ui";
import { DEMO_TODAY, courses, students } from "@/data/demo-data";
import { formatLongDate, formatShortDate, isBeforeCutoff, matchesSearch } from "@/lib/format";
import { useDemo } from "@/store/demo-store";
import type { CutoffMode, Reservation } from "@/types";

type StatusFilter = "pending" | "delivered" | "all";

const cutoffModes: { id: CutoffMode; label: string }[] = [
  { id: "automatico", label: "Automático" },
  { id: "abierto", label: "Abierto" },
  { id: "cerrado", label: "Cerrado" },
];

export default function CasinoPage() {
  const { reservations, menus, config, confirmDelivery, addManualReservation, updateCutoffMode } = useDemo();
  const allDates = menus.flatMap((week) => week.days.map((day) => day.date));
  const [date, setDate] = useState(DEMO_TODAY);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [course, setCourse] = useState("all");
  const [toast, setToast] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const dateIndex = allDates.indexOf(date);

  const dayReservations = reservations.filter((reservation) => reservation.date === date);
  const deliveredCount = dayReservations.filter((reservation) => reservation.deliveredAt).length;
  const pendingCount = dayReservations.length - deliveredCount;

  const cutoffOpenNow =
    config.cutoffMode === "abierto" || (config.cutoffMode === "automatico" && isBeforeCutoff(config.bookingCutoff));

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    return dayReservations.filter((reservation) => {
      const student = students.find((item) => item.id === reservation.studentId);
      if (!student) return false;
      const matchesTerm = matchesSearch(`${student.name} ${student.course}`, search);
      const matchesStatus = status === "all" || (status === "delivered" ? Boolean(reservation.deliveredAt) : !reservation.deliveredAt);
      const matchesCourse = course === "all" || student.course === course;
      return matchesTerm && matchesStatus && matchesCourse;
    });
  }, [course, dayReservations, search, status]);

  const activeMenuDay = menus.flatMap((week) => week.days).find((day) => day.date === date);
  const upcomingDates = allDates.filter((item) => item !== date);
  const countForDate = (target: string) => reservations.filter((reservation) => reservation.date === target).length;

  const deliver = (reservation: Reservation) => {
    const student = students.find((item) => item.id === reservation.studentId);
    confirmDelivery(reservation.id);
    if (student) setToast(`Almuerzo entregado a ${student.name}`);
  };

  return (
    <>
      <PanelHeader
        eyebrow="Casino Terravida"
        title="Almuerzos de hoy"
        description="Listado consolidado de reservas pagadas para el día seleccionado."
        actions={
          <button type="button" className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={17} /> Agregar reserva
          </button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-1">
          <button type="button" className="btn-quiet px-3" disabled={dateIndex <= 0} onClick={() => setDate(allDates[dateIndex - 1])} aria-label="Día anterior"><ArrowLeft size={17} /></button>
          <strong className="min-w-40 px-2 text-center text-sm">{formatLongDate(date)}</strong>
          <button type="button" className="btn-quiet px-3" disabled={dateIndex === allDates.length - 1} onClick={() => setDate(allDates[dateIndex + 1])} aria-label="Día siguiente"><ArrowRight size={17} /></button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-2 py-1.5">
          <span className="hidden text-xs font-bold text-[var(--muted)] sm:inline">Corte {config.bookingCutoff}</span>
          <span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-extrabold ${cutoffOpenNow ? "bg-[var(--pine-soft)] text-[var(--pine)]" : "bg-[var(--terra-soft)] text-[var(--terra)]"}`}>
            {cutoffOpenNow ? "Reservas abiertas" : "Corte alcanzado"}
          </span>
          <div className="flex rounded-lg bg-[oklch(94%_0.014_110)] p-0.5" role="group" aria-label="Modo de corte (demo)">
            {cutoffModes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={`min-h-8 rounded-md px-2 text-[0.65rem] font-extrabold transition-colors ${config.cutoffMode === mode.id ? "bg-[var(--paper)] text-[var(--navy-dark)] shadow-sm" : "text-[var(--muted)]"}`}
                onClick={() => updateCutoffMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="surface grid grid-cols-3 divide-x divide-[var(--line)] overflow-hidden rounded-xl" aria-label="Estado de reservas">
        {[
          { label: "Reservados", value: dayReservations.length, icon: UtensilsCrossed, tone: "text-[var(--navy)]" },
          { label: "Entregados", value: deliveredCount, icon: CheckCircle2, tone: "text-[var(--pine)]" },
          { label: "Pendientes", value: pendingCount, icon: Clock3, tone: "text-[var(--terra)]" },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="min-w-0 px-3 py-3 sm:flex sm:items-center sm:gap-3 sm:px-4">
              <Icon size={16} className={`${metric.tone} mb-2 sm:mb-0`} />
              <div className="min-w-0">
                <p className="mb-0.5 truncate text-[0.6rem] font-extrabold uppercase tracking-[0.07em] text-[var(--muted)]">{metric.label}</p>
                <strong className="display-font text-xl font-bold leading-none tabular-nums sm:text-2xl">{metric.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      <section className="surface mt-5 rounded-2xl p-3.5 sm:p-4">
        <label className="relative block">
          <span className="sr-only">Buscar alumno o curso</span>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--navy)]" size={18} aria-hidden="true" />
          <input className="field min-h-12 !pl-10 !pr-10 text-sm font-semibold" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar alumno o curso..." />
          {search && <button type="button" className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--navy-soft)]" onClick={() => setSearch("")} aria-label="Limpiar búsqueda"><X size={17} /></button>}
        </label>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-[1fr_1fr]">
          <div className="flex min-h-11 rounded-lg bg-[oklch(94%_0.014_110)] p-1" role="group" aria-label="Filtrar por estado">
            {(["pending", "delivered", "all"] as StatusFilter[]).map((item) => {
              const labels = { pending: "Pendientes", delivered: "Entregados", all: "Todos" };
              return <button key={item} type="button" className={`flex-1 rounded-md px-3 text-xs font-extrabold transition-colors ${status === item ? "bg-[var(--paper)] text-[var(--navy-dark)] shadow-sm" : "text-[var(--muted)]"}`} onClick={() => setStatus(item)}>{labels[item]}</button>;
            })}
          </div>
          <label><span className="sr-only">Curso</span><select className="field" value={course} onChange={(event) => setCourse(event.target.value)}><option value="all">Todos los cursos</option>{courses.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        </div>
      </section>

      <section className="mt-4" aria-live="polite">
        <p className="mb-2 px-1 text-sm font-bold text-[var(--muted)]">{filtered.length} {filtered.length === 1 ? "estudiante" : "estudiantes"}</p>
        {filtered.length === 0 ? (
          <div className="surface rounded-2xl p-8 text-center"><Search className="mx-auto text-[var(--line-accent)]" size={32} /><h2 className="display-font mt-3 mb-1 text-lg font-bold">No encontramos estudiantes</h2><p className="mb-0 text-sm text-[var(--muted)]">Prueba otra búsqueda, filtro o fecha.</p></div>
        ) : (
          <div className="surface overflow-hidden rounded-xl">
            <div className="hidden grid-cols-[minmax(13rem,1.4fr)_8rem_minmax(11rem,1fr)_9rem_8rem] items-center gap-4 border-b border-[var(--line)] bg-[oklch(96.5%_0.01_100)] px-4 py-2.5 text-[0.65rem] font-extrabold uppercase tracking-[0.08em] text-[var(--muted)] lg:grid">
              <span>Alumno</span>
              <span>Curso</span>
              <span>Menú</span>
              <span>Estado</span>
              <span className="text-right">Acción</span>
            </div>
            {filtered.map((reservation) => {
              const student = students.find((item) => item.id === reservation.studentId)!;
              const deliveredTime = reservation.deliveredAt
                ? new Intl.DateTimeFormat("es-CL", { hour: "2-digit", minute: "2-digit", timeZone: "America/Santiago" }).format(new Date(reservation.deliveredAt))
                : null;
              return (
                <article
                  key={reservation.id}
                  className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-[var(--line)] px-3.5 py-3 last:border-0 hover:bg-[oklch(98%_0.008_100)] sm:px-4 lg:grid-cols-[minmax(13rem,1.4fr)_8rem_minmax(11rem,1fr)_9rem_8rem] lg:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-full text-[0.65rem] font-extrabold ${reservation.deliveredAt ? "bg-[var(--pine-soft)] text-[var(--pine)]" : "bg-[var(--terra-soft)] text-[var(--terra)]"}`}>
                      {student.name.split(" ").slice(0, 2).map((part) => part[0]).join("")}
                    </span>
                    <div className="min-w-0">
                      <h2 className="mb-0 flex items-center gap-1.5 truncate text-sm font-extrabold">
                        {student.name}
                        {reservation.source === "manual" && <span className="rounded-full bg-[var(--navy-soft)] px-1.5 py-0.5 text-[0.58rem] font-extrabold uppercase tracking-wide text-[var(--navy)]">Manual</span>}
                      </h2>
                      <p className="mb-0 mt-0.5 truncate text-xs text-[var(--muted)] lg:hidden">{student.course} · {activeMenuDay?.main ?? "Menú del día"}</p>
                    </div>
                  </div>
                  <p className="mb-0 hidden text-sm text-[var(--muted)] lg:block">{student.course}</p>
                  <div className="hidden min-w-0 lg:block">
                    <p className="mb-0 truncate text-sm font-bold">{activeMenuDay?.main ?? "Menú del día"}</p>
                    <p className="mb-0 mt-0.5 truncate text-xs text-[var(--muted)]">{activeMenuDay?.vegetarian}</p>
                  </div>
                  <div className="hidden lg:block">
                    {reservation.deliveredAt ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--pine)]"><Check size={13} /> Entregado · {deliveredTime}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--terra)]"><Clock3 size={13} /> Pendiente</span>
                    )}
                  </div>
                  <div className="row-span-2 text-right lg:row-span-1">
                    {!reservation.deliveredAt ? (
                      <button type="button" className="btn-primary min-h-10 shrink-0 px-3.5 text-xs" onClick={() => deliver(reservation)}>
                        Entregar
                      </button>
                    ) : (
                      <span className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-[var(--pine)] lg:hidden"><Check size={13} /> {deliveredTime}</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-5" aria-label="Próximos almuerzos">
        <p className="mb-2 px-1 text-xs font-extrabold uppercase tracking-[0.08em] text-[var(--muted)]">Próximos almuerzos</p>
        <div className="surface flex gap-2 overflow-x-auto rounded-xl p-2">
          {upcomingDates.map((item) => (
            <button
              key={item}
              type="button"
              className="flex shrink-0 items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-bold text-[var(--ink)] transition-colors hover:border-[var(--line-accent)] hover:bg-[var(--navy-soft)]"
              onClick={() => setDate(item)}
            >
              {formatShortDate(item)}
              <span className="rounded-full bg-[var(--navy-soft)] px-1.5 py-0.5 text-[0.65rem] font-extrabold text-[var(--navy)]">{countForDate(item)}</span>
            </button>
          ))}
        </div>
      </section>

      {showAdd && (
        <AddReservationModal
          allDates={allDates}
          currentDate={date}
          onClose={() => setShowAdd(false)}
          onCreated={(name) => setToast(`Reserva agregada para ${name}`)}
          addManualReservation={addManualReservation}
        />
      )}

      {toast && <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2.5 rounded-xl bg-[var(--navy-dark)] px-4 py-3.5 text-sm font-bold text-[var(--paper)] shadow-[var(--shadow-lg)]" role="status"><CheckCircle2 size={17} className="text-[var(--pine-soft)]" /> {toast}</div>}
    </>
  );
}

function AddReservationModal({
  allDates,
  currentDate,
  onClose,
  onCreated,
  addManualReservation,
}: {
  allDates: string[];
  currentDate: string;
  onClose: () => void;
  onCreated: (name: string) => void;
  addManualReservation: (studentId: string, date: string) => Reservation | null;
}) {
  const [course, setCourse] = useState("");
  const [studentId, setStudentId] = useState("");
  const [date, setDate] = useState(currentDate);
  const [error, setError] = useState("");
  const filteredStudents = students.filter((student) => student.course === course);
  const student = students.find((item) => item.id === studentId);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);

  const submit = () => {
    if (!studentId || !student) return;
    const reservation = addManualReservation(studentId, date);
    if (!reservation) {
      setError(`${student.name} ya tiene una reserva para esa fecha.`);
      return;
    }
    onCreated(student.name);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[color:var(--ink)]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="add-title">
      <div className="page-enter w-full max-w-sm rounded-2xl bg-[var(--paper)] p-5 shadow-[var(--shadow-lg)] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--navy-soft)] text-[var(--navy)]"><UserRoundPlus size={19} /></span>
          <button type="button" className="btn-quiet px-2" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
        </div>
        <h2 id="add-title" className="display-font mt-4 mb-1 text-xl font-bold">Agregar reserva</h2>
        <p className="mb-4 text-sm text-[var(--muted)]">Excepción operativa para un caso puntual, fuera del flujo online.</p>

        <div className="grid gap-3">
          <label className="grid gap-1.5">
            <span className="text-xs font-extrabold">Curso</span>
            <select className="field" value={course} onChange={(event) => { setCourse(event.target.value); setStudentId(""); setError(""); }}>
              <option value="">Selecciona un curso</option>
              {courses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-xs font-extrabold">Alumno</span>
            <select className="field" value={studentId} disabled={!course} onChange={(event) => { setStudentId(event.target.value); setError(""); }}>
              <option value="">{course ? "Selecciona un alumno" : "Primero selecciona el curso"}</option>
              {filteredStudents.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-xs font-extrabold">Fecha</span>
            <select className="field" value={date} onChange={(event) => { setDate(event.target.value); setError(""); }}>
              {allDates.map((item) => <option key={item} value={item}>{formatLongDate(item)}</option>)}
            </select>
          </label>
        </div>

        {error && <p className="mt-3 mb-0 rounded-lg bg-[var(--terra-soft)] px-3 py-2 text-xs font-bold text-[var(--terra)]">{error}</p>}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="button" className="btn-primary" disabled={!studentId} onClick={submit}><Plus size={16} /> Confirmar reserva</button>
        </div>
      </div>
    </div>
  );
}
