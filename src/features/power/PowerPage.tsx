import { useMemo } from 'react';
import { Zap } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CountUp } from '../../shared/components';
import { formatDisplayDate } from '../../shared/utils/format';
import { t, locale } from '../../i18n';
import { computePowerHistory, getRank, RECORD_BONUS, FAILURE_REP_BONUS, BODYWEIGHT_KG } from './power';

const formatPower = (n: number) => n.toLocaleString(locale);

export function PowerPage() {
  const dayWorkouts = useStore((s) => s.dayWorkouts);
  const history = useMemo(() => computePowerHistory(dayWorkouts), [dayWorkouts]);

  const last = history[history.length - 1];
  const power = last?.total ?? 0;
  const { current, next } = getRank(power);
  const progress = next ? ((power - current.min) / (next.min - current.min)) * 100 : 100;

  return (
    <div className="flex flex-col gap-6 p-4 pb-24">
      <h1 data-testid="power-title" className="text-2xl font-bold text-text-primary flex items-center gap-2">
        <Zap className="w-6 h-6 text-accent" />
        {t('Power level')}
      </h1>

      {/* Lectura del rastreador, como la pantalla de la serie: mira circular con flechas hacia el centro y el número abajo */}
      <div className="flex flex-col items-center gap-4 text-accent">
        <div className="relative w-64 flex items-center justify-center">
          <span aria-hidden="true" className="absolute left-0 text-2xl">▶</span>
          <span aria-hidden="true" className="absolute right-0 text-2xl">◀</span>
          <div
            data-testid="power-reading"
            className="power-reading relative w-48 h-48 rounded-[50%] border-[6px] border-accent overflow-hidden flex flex-col items-center justify-center gap-2 bg-bg-deep/40"
          >
            <p className="text-xs uppercase tracking-widest text-text-secondary">{t('Scanning...')}</p>
            <Zap aria-hidden="true" className="w-14 h-14 text-bg-deep fill-bg-deep drop-shadow-[0_0_2px_rgb(var(--accent))]" />
            <p data-testid="power-rank" className="px-4 text-center font-display text-xs uppercase leading-tight">{t(current.name)}</p>
            <span aria-hidden="true" className="absolute bottom-3 text-lg">▲</span>
          </div>
          {/* Barras de señal */}
          <span aria-hidden="true" className="absolute -bottom-1 right-2 flex items-end gap-0.5">
            {[4, 7, 10, 13, 16].map((h) => <span key={h} className="w-1 bg-accent" style={{ height: h }} />)}
          </span>
        </div>
        <p data-testid="power-value" className="flex items-center gap-3 font-display text-5xl">
          <span aria-hidden="true" className="text-sm tracking-tighter">●▸▸</span>
          <CountUp value={power} format={formatPower} duration={1800} />
          <span aria-hidden="true" className="text-sm tracking-tighter">◂◂●</span>
        </p>
      </div>

      <div className="p-4 rounded-card bg-bg-surface border border-border-subtle">
        <div className="h-3 bg-bg-elevated border border-border-subtle overflow-hidden">
          <div className="h-full bg-accent transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-sm text-text-secondary">
          {next
            ? t('%1 to %2', formatPower(next.min - power), t(next.name))
            : t('Maximum rank reached')}
        </p>
      </div>

      {last ? (
        <div data-testid="power-last" className="p-4 rounded-card bg-bg-surface border border-border-subtle">
          <p className="text-xs text-text-secondary uppercase tracking-widest">{t('Last routine')}</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-text-primary">
              {last.routineName} · {formatDisplayDate(last.date, { day: 'numeric', month: 'short' })}
            </span>
            <span className="font-mono text-xl text-accent">+{formatPower(last.gained)}</span>
          </div>
          {last.records > 0 && (
            <p className="text-sm text-success mt-1">{t('%1 new records', last.records)}</p>
          )}
        </div>
      ) : (
        <p className="text-text-secondary text-sm text-center py-6">{t('Complete a routine to see your progress')}</p>
      )}

      <div className="p-4 rounded-card bg-bg-surface border border-border-subtle text-sm text-text-secondary">
        <p className="text-text-primary mb-2">{t('How it is measured')}</p>
        <ul className="flex flex-col gap-1">
          <li>{t('Weight × reps of every set ÷ 10 (bodyweight counts as %1 kg)', BODYWEIGHT_KG)}</li>
          <li>{t('+%1 for each exercise where you beat your best estimated strength', RECORD_BONUS)}</li>
          <li>{t('+%1 per rep on to-failure exercises', FAILURE_REP_BONUS)}</li>
        </ul>
      </div>
    </div>
  );
}
