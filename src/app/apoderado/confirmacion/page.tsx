"use client";

import Link from "next/link";
import { ArrowRight, Check, House, PartyPopper } from "lucide-react";
import { FlowGuard } from "@/components/flow-guard";
import { PortalShell } from "@/components/portal-shell";
import { students } from "@/data/demo-data";
import { formatCLP, formatLongDate } from "@/lib/format";
import { useDemo } from "@/store/demo-store";

export default function ConfirmationPage() {
  const { lastOrderId, orders } = useDemo();
  const order = orders.find((item) => item.id === lastOrderId);
  const student = students.find((item) => item.id === order?.studentId);

  if (!order || !student) {
    return <PortalShell step={4}><FlowGuard title="No hay una compra reciente" description="Completa una reserva para ver su confirmación." /></PortalShell>;
  }

  return (
    <PortalShell step={4}>
      <div className="mx-auto max-w-2xl text-center">
        <div className="relative mx-auto grid size-16 place-items-center rounded-full bg-[var(--navy)] text-[var(--paper)] shadow-[0_12px_32px_oklch(33%_0.06_258/0.28)]">
          <Check size={30} strokeWidth={2.4} aria-hidden="true" />
          <PartyPopper className="absolute -right-3 -top-1.5 text-[var(--terra)]" size={20} aria-hidden="true" />
        </div>
        <span className="eyebrow mt-5">Reserva completada</span>
        <h1 className="display-font mt-2 text-[1.55rem] font-bold leading-none tracking-[-0.02em] sm:text-[1.75rem]">Pago confirmado</h1>
        <p className="mx-auto mt-3 max-w-lg text-[var(--muted)]">Los almuerzos de <strong className="text-[var(--ink)]">{student.name}</strong> quedaron reservados correctamente.</p>

        <section className="surface mt-7 rounded-2xl p-4 text-left sm:p-6" aria-label="Detalle de la reserva">
          <div className="flex flex-col gap-2 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="mb-0.5 text-base font-extrabold">{student.name}</h2><p className="mb-0 text-sm text-[var(--muted)]">{student.course}</p></div>
            <div className="sm:text-right"><p className="mb-0.5 text-xs font-bold text-[var(--muted)]">Total pagado</p><strong className="text-lg tabular-nums">{formatCLP(order.total)}</strong></div>
          </div>
          <ul className="mt-4 grid gap-2.5 p-0 sm:grid-cols-2">
            {order.dates.map((date) => <li key={date} className="flex items-center gap-2.5 rounded-lg bg-[var(--navy-soft)] px-3 py-2.5 text-sm font-bold"><Check size={16} className="text-[var(--navy)]" /> {formatLongDate(date)}</li>)}
          </ul>
        </section>

        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link href="/panel" className="btn-primary">Verlo ahora en Casino <ArrowRight size={17} /></Link>
          <Link href="/" className="btn-secondary"><House size={17} /> Volver al inicio</Link>
        </div>
        <p className="mt-4 text-sm text-[var(--muted)]">La reserva ya está disponible para el equipo del casino.</p>
      </div>
    </PortalShell>
  );
}
