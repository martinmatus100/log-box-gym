import { useState } from 'react';
import { CalendarDays, Wallet, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CountUp } from '../../shared/components';
import { formatDate, formatMoney, formatDisplayDate } from '../../shared/utils/format';
import { t, locale } from '../../i18n';

// Iniciales de lunes a domingo en el idioma activo (el 1/1/2024 fue lunes)
const WEEK_DAYS = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: 'narrow' }));

const formatDay = (date: string) =>
  formatDisplayDate(date, { weekday: 'short', day: 'numeric', month: 'short' });

/** Calendario mensual: marca días con rutina completada (acento) y con pago de cuota ($ azul). */
export function MonthCalendar() {
  const dayWorkouts = useStore((s) => s.dayWorkouts);
  const payments = useStore((s) => s.payments);
  const today = formatDate(new Date());
  const [selected, setSelected] = useState(today);

  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const { year, month } = view;
  const isCurrentMonth = today.startsWith(formatDate(new Date(year, month, 1)).slice(0, 7));
  // new Date normaliza meses fuera de rango (-1 → diciembre del año anterior)
  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7; // semana empieza el lunes
  const days = Array.from({ length: daysInMonth }, (_, i) => formatDate(new Date(year, month, i + 1)));

  const completedOn = (date: string) => dayWorkouts.filter((w) => w.date === date && w.status === 'completed');
  const paidOn = (date: string) => payments.filter((p) => p.date === date);

  const selectedWorkouts = completedOn(selected);
  const selectedPayments = paidOn(selected);

  return (
    <div data-testid="month-calendar" className="p-4 rounded-card bg-bg-surface border border-border-subtle">
      <div className="flex items-center gap-2 mb-4">
        <CalendarDays className="w-5 h-5 text-accent" />
        <h2 className="flex-1 text-lg font-semibold text-text-primary">
          {new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
        </h2>
        <button type="button" data-testid="prev-month-btn" aria-label={t('Previous month')} onClick={() => shiftMonth(-1)} className="w-9 h-9 flex items-center justify-center rounded-card border border-border-subtle text-text-secondary hover:text-accent active:scale-95">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button type="button" data-testid="next-month-btn" aria-label={t('Next month')} disabled={isCurrentMonth} onClick={() => shiftMonth(1)} className="w-9 h-9 flex items-center justify-center rounded-card border border-border-subtle text-text-secondary hover:text-accent active:scale-95 disabled:opacity-30 disabled:pointer-events-none">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEK_DAYS.map((d, i) => (
          <span key={i} className="text-xs text-text-secondary pb-1">{d}</span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => <span key={`b${i}`} />)}
        {days.map((date) => {
          const trained = completedOn(date).length > 0;
          const paid = paidOn(date).length > 0;
          const isSelected = date === selected;
          return (
            <button
              key={date}
              type="button"
              data-testid={`month-day-${date}`}
              aria-pressed={isSelected}
              aria-label={`${formatDay(date)}${trained ? `, ${t('routine completed')}` : ''}${paid ? `, ${t('fee payment')}` : ''}`}
              onClick={() => setSelected(date)}
              className={`h-10 flex flex-col items-center justify-center rounded-card border text-sm font-mono active:scale-95 ${
                isSelected ? 'border-accent text-accent' : date === today ? 'border-text-secondary text-text-primary' : 'border-transparent text-text-primary'
              } ${trained ? 'bg-accent/15' : ''}`}
            >
              {Number(date.slice(8))}
              <span className="flex items-center gap-0.5 h-3">
                {trained && <span className="w-1.5 h-1.5 bg-accent" />}
                {paid && <span aria-hidden="true" className="text-xs leading-none font-bold text-pay [text-shadow:0_0_6px_#3DA9FF]">$</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex gap-4 mt-3 text-xs text-text-secondary">
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-accent" />{t('Routine completed')}</span>
        <span className="flex items-center gap-1"><span className="font-bold text-pay">$</span>{t('Fee payment')}</span>
      </div>

      <div data-testid="month-day-detail" className="mt-4 p-3 rounded-card bg-bg-elevated">
        <p className="text-xs text-text-secondary mb-2 capitalize">{formatDay(selected)}</p>
        {selectedWorkouts.length === 0 && selectedPayments.length === 0 && (
          <p className="text-sm text-text-secondary">{t('No activity')}</p>
        )}
        {selectedWorkouts.map((w) => (
          <p key={w.id} className="text-sm text-accent">✓ {w.routineName}</p>
        ))}
        {selectedPayments.map((p) => (
          <p key={p.id} className="text-sm text-pay">{t('Fee paid: %1', formatMoney(p.amount))}</p>
        ))}
      </div>
    </div>
  );
}

export function PaymentsList() {
  const payments = useStore((s) => s.payments);
  const deletePayment = useStore((s) => s.deletePayment);
  const sorted = [...payments].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div data-testid="payments-list" className="p-4 rounded-card bg-bg-surface border border-border-subtle">
      <div className="flex items-center gap-2 mb-4">
        <Wallet className="w-5 h-5 text-pay" />
        <h2 className="text-lg font-semibold text-text-primary">{t('Fee payments')}</h2>
      </div>
      {sorted.length === 0 ? (
        <p className="text-text-secondary text-sm text-center py-4">{t('No payments yet. Use "Gym payment" in Train.')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {sorted.map((p) => (
            <li key={p.id} className="flex items-center justify-between p-3 rounded-card bg-bg-elevated">
              <span className="text-sm text-text-primary capitalize">{formatDay(p.date)}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-accent"><CountUp value={p.amount} format={formatMoney} /></span>
                <button
                  type="button"
                  aria-label={t('Delete payment of %1', formatDay(p.date))}
                  onClick={() => confirm(t('Delete this payment?')) && deletePayment(p.id)}
                  className="p-1 text-text-secondary hover:text-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
