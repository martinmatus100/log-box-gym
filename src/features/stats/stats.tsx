import { useEffect, useMemo, useState } from 'react';
import { Flame, CalendarDays, Download, Upload, TrendingUp, Zap, Trophy, Target } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useStore } from '../../store/useStore';
import { PillButton, CountUp } from '../../shared/components';
import { getBackupInfo, restoreFromBackup } from '../../shared/utils/storage';
import { formatDate, formatDisplayDate, formatMoney } from '../../shared/utils/format';
import { t, locale } from '../../i18n';
import { MonthCalendar, PaymentsList } from './history';
import { computePowerHistory } from '../power';

export function StatsPage() {
  const dayWorkouts = useStore(state => state.dayWorkouts);
  const routines = useStore(state => state.routines);
  const settings = useStore(state => state.settings);
  const payments = useStore(state => state.payments);
  const setState = useStore(state => state.setState);
  
  const [showImportModal, setShowImportModal] = useState(false);
  const [importError, setImportError] = useState('');
  const [backupInfo, setBackupInfo] = useState<{ timestamp: number; routines: number; workouts: number }[]>([]);
  const [selectedExercise, setSelectedExercise] = useState('');
  const [weightHistory, setWeightHistory] = useState<{ date: string; weight: number }[]>([]);
  const [exerciseOptions, setExerciseOptions] = useState<string[]>([]);
  
  const [selectedFailureExercise, setSelectedFailureExercise] = useState('');
  const [failureExerciseOptions, setFailureExerciseOptions] = useState<string[]>([]);
  const [failureHistory, setFailureHistory] = useState<{ date: string; reps: number; weight: number }[]>([]);
  
  const [exerciseProgress, setExerciseProgress] = useState<{ name: string; best: number; latest: number }[]>([]);
  const [selectedProgressRoutine, setSelectedProgressRoutine] = useState('');
  const [progressRoutineOptions, setProgressRoutineOptions] = useState<{ id: string; name: string }[]>([]);
  
  // Gasto de cuota por mes (YYYY-MM), en orden
  const monthlyFees = useMemo(() => {
    const byMonth = new Map<string, number>();
    for (const p of payments) byMonth.set(p.date.slice(0, 7), (byMonth.get(p.date.slice(0, 7)) ?? 0) + p.amount);
    return [...byMonth].sort(([a], [b]) => a.localeCompare(b)).map(([month, amount]) => ({ month, amount }));
  }, [payments]);

  const powerHistory = useMemo(() => computePowerHistory(dayWorkouts), [dayWorkouts]);

  const exportData = () => {
    const data = {
      routines,
      dayWorkouts,
      payments,
      settings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logboxgym-backup-${formatDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (!data.routines || !data.dayWorkouts) {
          setImportError(t('Invalid file. It does not contain Log Box Gym data.'));
          return;
        }
        
        setState({
          routines: data.routines || [],
          dayWorkouts: data.dayWorkouts || [],
          // Backups anteriores a los pagos no traen este campo
          payments: Array.isArray(data.payments) ? data.payments : [],
          settings: data.settings || settings,
        });
        
        setShowImportModal(false);
        setImportError('');
      } catch {
        setImportError(t('Could not read the file. Make sure it is valid JSON.'));
      }
    };
    reader.readAsText(file);
  };
  
  useEffect(() => {
    setBackupInfo(getBackupInfo());
    
    const exerciseNames = [...new Set(
      dayWorkouts.flatMap(w => w.exercises.map((e: any) => e.name))
    )];
    setExerciseOptions(exerciseNames);
    
    const failureExercises = [...new Set(
      dayWorkouts.flatMap(w => w.exercises
        .filter((e: any) => e.toFailure && Array.isArray(e.completedSets) && e.completedSets.length > 0)
        .map((e: any) => e.name)
      )
    )];
    setFailureExerciseOptions(failureExercises);
    
    if (selectedExercise && exerciseNames.includes(selectedExercise)) {
      const history = dayWorkouts
        .filter(w => w.status === 'completed')
        .flatMap(w => w.exercises
          .filter((e: any) => e.name === selectedExercise && Array.isArray(e.completedSets) && e.completedSets.length > 0)
          .flatMap((e: any) => e.completedSets.map((set: any) => ({
            date: w.date,
            weight: set.weight,
          })))
        )
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-10);
      setWeightHistory(history);
    } else if (selectedExercise) {
      setWeightHistory([]);
    }
    
    if (selectedFailureExercise && failureExercises.includes(selectedFailureExercise)) {
      const history = dayWorkouts
        .filter(w => w.status === 'completed')
        .flatMap(w => w.exercises
          .filter((e: any) => e.name === selectedFailureExercise && e.toFailure && Array.isArray(e.completedSets) && e.completedSets.length > 0)
          .flatMap((e: any) => e.completedSets.map((set: any) => ({
            date: w.date,
            reps: set.reps,
            weight: set.weight,
          })))
        )
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-15);
      setFailureHistory(history);
    } else if (selectedFailureExercise) {
      setFailureHistory([]);
    }
    
    const completedWorkouts = dayWorkouts
      .filter(w => w.status === 'completed')
      .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
    
    const routineMap = new Map<string, { id: string; name: string }>();
    completedWorkouts.forEach(w => {
      if (!routineMap.has(w.routineId)) {
        routineMap.set(w.routineId, { id: w.routineId, name: w.routineName });
      }
    });
    const routineOpts = Array.from(routineMap.values());
    setProgressRoutineOptions(routineOpts);
    
    if (completedWorkouts.length > 0) {
      if (!selectedProgressRoutine && routineOpts.length > 0) {
        setSelectedProgressRoutine(completedWorkouts[0].routineId);
      }
      
      const targetRoutineId = selectedProgressRoutine || completedWorkouts[0].routineId;
      const targetWorkout = completedWorkouts.find(w => w.routineId === targetRoutineId) || completedWorkouts[0];
      
      const sameRoutineWorkouts = completedWorkouts.filter(w => w.routineId === targetWorkout.routineId);
      
      const progressData = targetWorkout.exercises
        .filter((e: any) => e.completedSets && e.completedSets.length > 0)
        .map((exercise: any) => {
          const allSets = sameRoutineWorkouts
            .flatMap(w => w.exercises
              .filter((e: any) => e.name === exercise.name && Array.isArray(e.completedSets))
              .flatMap((e: any) => e.completedSets.map((s: any) => s.weight))
            );
          
          const best = allSets.length > 0 ? Math.max(...allSets) : 0;
          const latestSets = exercise.completedSets || [];
          const latest = latestSets.length > 0 ? latestSets[latestSets.length - 1].weight : 0;
          
          return { name: exercise.name, best, latest };
        });
      
      setExerciseProgress(progressData);
    } else {
      setExerciseProgress([]);
    }
  }, [dayWorkouts, routines, selectedExercise, selectedFailureExercise, selectedProgressRoutine]);
  
  return (
    <div className="flex flex-col gap-6 p-4 pb-24">
      <h1 data-testid="stats-title" className="text-2xl font-bold text-text-primary flex items-center gap-2">
        <Flame className="w-6 h-6 text-accent" />
        {t('Stats')}
      </h1>
      
      <MonthCalendar />
      <PaymentsList />

      {monthlyFees.length > 0 && (
        <div className="p-4 rounded-card bg-bg-surface border border-border-subtle">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-text-primary">{t('Monthly fee spending')}</h2>
          </div>
          <div data-testid="fees-chart" className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyFees}>
                <XAxis dataKey="month" tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }} tickFormatter={formatMonth} />
                <YAxis tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }} width={60} tickFormatter={formatMoney} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgb(var(--bg-surface))', border: '1px solid rgb(var(--accent) / 0.4)', borderRadius: '12px' }}
                  cursor={{ stroke: 'rgb(var(--accent) / 0.4)' }}
                  labelFormatter={formatMonth}
                  formatter={(value: number) => [formatMoney(value), t('Amount')]}
                />
                <Area type="monotone" dataKey="amount" stroke="rgb(var(--accent))" strokeWidth={2} fill="rgb(var(--accent) / 0.2)" dot={{ fill: 'rgb(var(--accent))', r: 4 }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {powerHistory.length > 0 && (
        <div className="p-4 rounded-card bg-bg-surface border border-border-subtle">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-text-primary">{t('Power level progress')}</h2>
          </div>
          <div data-testid="power-chart" className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={powerHistory}>
                <XAxis
                  dataKey="date"
                  tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }}
                  tickFormatter={(val) => formatDisplayDate(val, { day: 'numeric', month: 'short' })}
                />
                <YAxis tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }} width={50} tickFormatter={(n: number) => n.toLocaleString(locale)} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgb(var(--bg-surface))', border: '1px solid rgb(var(--accent) / 0.4)', borderRadius: '12px' }}
                  labelFormatter={(val) => formatDisplayDate(val, { day: 'numeric', month: 'short' })}
                  formatter={(value: number) => [value.toLocaleString(locale), t('Power')]}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="rgb(var(--accent))"
                  strokeWidth={2}
                  dot={{ fill: 'rgb(var(--accent))', r: 3 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="p-4 rounded-card bg-bg-surface border border-border-subtle">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-text-primary">{t('Last routine progress')}</h2>
        </div>
        {progressRoutineOptions.length > 1 && (
          <select
            data-testid="progress-routine-select"
            value={selectedProgressRoutine}
            onChange={(e) => setSelectedProgressRoutine(e.target.value)}
            className="w-full h-12 px-4 bg-bg-elevated rounded-full border-2 border-border-subtle text-text-primary mb-4"
          >
            {progressRoutineOptions.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        )}
        {exerciseProgress.length > 0 ? (
          <>
            <div className="flex gap-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-accent" />
                <span className="text-xs text-text-secondary">{t('Last weight')}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-success" />
                <span className="text-xs text-text-secondary">{t('Best weight')}</span>
              </div>
            </div>
            <div data-testid="exercise-progress-chart" className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={exerciseProgress}
                  layout="vertical"
                  margin={{ left: 10, right: 20, top: 5, bottom: 5 }}
                  barGap={4}
                >
                  <XAxis type="number" tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }} unit="kg" />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }}
                    width={100}
                    tickFormatter={(val: string) => val.length > 14 ? val.slice(0, 14) + '…' : val}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgb(var(--bg-surface))', border: '1px solid rgb(var(--accent) / 0.4)', borderRadius: '12px' }}
                    formatter={(value: number, name: string) => [formatWeight(value), name === 'latest' ? t('Last') : t('Best')]}
                  />
                  <Bar dataKey="latest" name="latest" radius={[0, 4, 4, 0]} barSize={12}>
                    {exerciseProgress.map((_, index) => (
                      <Cell key={`latest-${index}`} fill="rgb(var(--accent))" />
                    ))}
                  </Bar>
                  <Bar dataKey="best" name="best" radius={[0, 4, 4, 0]} barSize={12}>
                    {exerciseProgress.map((_, index) => (
                      <Cell key={`best-${index}`} fill="rgb(var(--success))" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {exerciseProgress.map((ex, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-card bg-bg-elevated">
                  <span className="text-sm text-text-primary truncate max-w-[140px]">{ex.name}</span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-accent" />
                      <span className="text-sm font-mono font-bold text-accent">{weightReadout(ex.latest)}</span>
                    </div>
                    <span className="text-text-secondary text-xs">vs</span>
                    <div className="flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-success" />
                      <span className="text-sm font-mono font-bold text-success">{weightReadout(ex.best)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="text-text-secondary text-sm text-center py-6">{t('Complete a routine to see your progress')}</p>
        )}
      </div>

      {exerciseOptions.length > 0 && (
        <div className="p-4 rounded-card bg-bg-surface border border-border-subtle">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-text-primary">{t('Weight progress')}</h2>
          </div>
          <select
            data-testid="exercise-select"
            value={selectedExercise}
            onChange={(e) => setSelectedExercise(e.target.value)}
            className="w-full h-12 px-4 bg-bg-elevated rounded-full border-2 border-border-subtle text-text-primary mb-4"
          >
            <option value="">{t('Select exercise')}</option>
            {exerciseOptions.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          {selectedExercise && weightHistory.length > 0 && (
            <div data-testid="weight-chart" className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightHistory}>
                  <XAxis
                    dataKey="date"
                    tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }}
                    tickFormatter={(val) => formatDisplayDate(val, { day: 'numeric', month: 'short' })}
                  />
                  <YAxis
                    tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgb(var(--bg-surface))', border: '1px solid rgb(var(--accent) / 0.4)', borderRadius: '12px' }}
                    formatter={(value: number) => [formatWeight(value), t('Weight')]}
                    labelFormatter={(val) => formatDisplayDate(val, { day: 'numeric', month: 'short' })}
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="rgb(var(--accent))"
                    strokeWidth={2}
                    dot={{ fill: 'rgb(var(--accent))', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          {selectedExercise && weightHistory.length === 0 && (
            <p className="text-text-secondary text-sm text-center py-4">{t('No weight data for this exercise')}</p>
          )}
        </div>
      )}

      {failureExerciseOptions.length > 0 && (
        <div className="p-4 rounded-card bg-bg-surface border border-border-subtle">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-text-primary">{t('To-failure exercises')}</h2>
          </div>
          <p className="text-text-secondary text-sm mb-4">
            {t('Reps achieved on to-failure exercises')}
          </p>
          <select
            data-testid="failure-exercise-select"
            value={selectedFailureExercise}
            onChange={(e) => setSelectedFailureExercise(e.target.value)}
            className="w-full h-12 px-4 bg-bg-elevated rounded-full border-2 border-border-subtle text-text-primary mb-4"
          >
            <option value="">{t('Select to-failure exercise')}</option>
            {failureExerciseOptions.map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          {selectedFailureExercise && failureHistory.length > 0 && (
            <div data-testid="failure-chart" className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={failureHistory}>
                  <XAxis
                    dataKey="date"
                    tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }}
                    tickFormatter={(val) => formatDisplayDate(val, { day: 'numeric', month: 'short' })}
                  />
                  <YAxis
                    tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 10 }}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgb(var(--bg-surface))', border: '1px solid rgb(var(--accent) / 0.4)', borderRadius: '12px' }}
                    labelFormatter={(val) => formatDisplayDate(val, { day: 'numeric', month: 'short' })}
                    formatter={(value: number, name: string) => {
                      if (name === 'reps') return [t('%1 reps', value), t('Reps')];
                      return [formatWeight(value), t('Weight')];
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="reps"
                    stroke="rgb(var(--accent))"
                    strokeWidth={2}
                    dot={{ fill: 'rgb(var(--accent))', r: 4 }}
                    activeDot={{ r: 6 }}
                    name="reps"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          {selectedFailureExercise && failureHistory.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="p-2 rounded-card bg-bg-elevated text-center">
                <p className="text-xs text-text-secondary">{t('Last reps')}</p>
                <p className="text-lg font-bold text-accent"><CountUp value={failureHistory[failureHistory.length - 1]?.reps || 0} /></p>
              </div>
              <div className="p-2 rounded-card bg-bg-elevated text-center">
                <p className="text-xs text-text-secondary">{t('Best record')}</p>
                <p className="text-lg font-bold text-accent"><CountUp value={Math.max(...failureHistory.map(h => h.reps))} /></p>
              </div>
              <div className="p-2 rounded-card bg-bg-elevated text-center">
                <p className="text-xs text-text-secondary">{t('Average')}</p>
                <p className="text-lg font-bold text-accent"><CountUp value={Math.round(failureHistory.reduce((sum, h) => sum + h.reps, 0) / failureHistory.length)} /></p>
              </div>
            </div>
          )}
          {selectedFailureExercise && failureHistory.length === 0 && (
            <p className="text-text-secondary text-sm text-center py-4">{t('No to-failure data')}</p>
          )}
        </div>
      )}
      
      <div className="mt-4 pt-4 border-t border-border-subtle">
        <h2 className="text-lg font-semibold text-text-primary mb-4">{t('Backup')}</h2>
        <div className="flex gap-3 mb-3">
          <PillButton data-testid="export-btn" variant="secondary" onClick={exportData} className="flex-1">
            <Upload className="w-4 h-4 mr-2" />{t('Export')}
          </PillButton>
          <PillButton data-testid="import-btn" variant="secondary" onClick={() => setShowImportModal(true)} className="flex-1">
            <Download className="w-4 h-4 mr-2" />{t('Import')}
          </PillButton>
        </div>
        {backupInfo.length > 0 && (
          <div className="p-3 rounded-card bg-bg-elevated border border-border-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-text-secondary">{t('Last automatic backup')}</span>
              <span className="text-xs text-text-secondary">
                {new Date(backupInfo[backupInfo.length - 1].timestamp).toLocaleDateString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p className="text-xs text-text-secondary mb-2">
              {t('%1 routines, %2 workouts', backupInfo[backupInfo.length - 1].routines, backupInfo[backupInfo.length - 1].workouts)}
            </p>
            <PillButton
              variant="danger"
              size="sm"
              className="w-full"
              onClick={() => {
                if (restoreFromBackup()) {
                  window.location.reload();
                }
              }}
            >
              {t('Restore last backup')}
            </PillButton>
          </div>
        )}
      </div>
      
      {showImportModal && (
        <div className="fixed inset-0 bg-bg-deep/80 z-[60] flex items-center justify-center p-4">
          <div data-testid="import-modal" className="w-full max-w-sm bg-bg-surface rounded-card p-6 border border-border-subtle">
            <h3 className="text-lg font-semibold text-text-primary mb-4">{t('Import data')}</h3>
            <p className="text-text-secondary text-sm mb-4">
              {t('Importing will replace all current routines, workouts and payments.')}
            </p>
            <input
              type="file"
              accept=".json"
              onChange={importData}
              className="w-full mb-4 text-sm text-text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-2 file:border-border-subtle file:text-text-primary file:bg-transparent hover:file:bg-bg-elevated cursor-pointer"
            />
            {importError && <p className="text-danger text-sm mb-4">{importError}</p>}
            <PillButton variant="ghost" onClick={() => { setShowImportModal(false); setImportError(''); }} className="w-full">
              {t('Cancel')}
            </PillButton>
          </div>
        </div>
      )}
    </div>
  );
}

// Peso corporal se guarda como 0
function formatWeight(weight: number): string {
  return weight === 0 ? t('Bodyweight') : `${weight}kg`;
}

// Peso con conteo animado; peso corporal (0) se muestra como texto sin animar
function weightReadout(weight: number) {
  return weight === 0 ? formatWeight(0) : <CountUp value={weight} format={(n) => `${n}kg`} />;
}

function formatMonth(month: string): string {
  return formatDisplayDate(month + '-01', { month: 'short', year: '2-digit' });
}
