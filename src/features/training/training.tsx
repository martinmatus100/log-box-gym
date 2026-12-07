import { useState, useEffect, useRef } from 'react';
import { Plus, Play, Check, X, Zap, Link, Wallet } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatTime, formatMoney, formatDisplayDate, generateId } from '../../shared/utils/format';
import { t } from '../../i18n';
import { Routine, DayWorkout, CompletedExercise, CompletedSet } from '../../shared/types';
import { PillButton } from '../../shared/components';

export function TrainingPage() {
  const { selectedDate, getDayWorkoutsForDate, deleteDayWorkout, startWorkout, finishWorkout } = useStore();
  const dayWorkouts = getDayWorkoutsForDate(selectedDate);

  return (
    <div className="flex flex-col min-h-full pb-24">
      <div className="p-4">
        <h1 data-testid="training-title" className="text-2xl font-bold text-text-primary flex items-center gap-2">
          {t('Train')}
        </h1>
      </div>

      <DayWorkoutsList date={selectedDate} dayWorkouts={dayWorkouts} onDelete={deleteDayWorkout} onStart={startWorkout} onFinish={finishWorkout} />
    </div>
  );
}

function PaymentModal({ date, onClose }: { date: string; onClose: () => void }) {
  const addPayment = useStore((s) => s.addPayment);
  const payments = useStore((s) => s.payments);
  const amountFor = (d: string) => payments.find((p) => p.date === d)?.amount;
  const [amount, setAmount] = useState(() => String(amountFor(date) ?? ''));
  const [paymentDate, setPaymentDate] = useState(date);
  const isEditing = amountFor(paymentDate) !== undefined;
  const value = parseFloat(amount);
  const isValid = Number.isFinite(value) && value > 0 && /^\d{4}-\d{2}-\d{2}$/.test(paymentDate);

  const save = () => {
    if (!isValid) return;
    addPayment({ id: generateId(), date: paymentDate, amount: value });
    onClose();
  };

  return (
    // z-[60]: por encima del header y la barra inferior (z-50), que tapaban los botones
    <div className="fixed inset-0 bg-bg-deep/80 z-[60] flex items-end justify-center">
      <div data-testid="payment-modal" role="dialog" aria-labelledby="payment-title" className="w-full max-w-lg bg-bg-surface rounded-t-card p-4">
        <h3 id="payment-title" className="text-lg font-semibold text-text-primary mb-4">{isEditing ? t('Edit payment') : t('Gym payment')}</h3>
        <label htmlFor="payment-date" className="text-xs text-text-secondary mb-1 block">{t('Date')} *</label>
        <input
          id="payment-date"
          data-testid="payment-date-input"
          type="date"
          value={paymentDate}
          onChange={(e) => {
            setPaymentDate(e.target.value);
            const existing = amountFor(e.target.value);
            if (existing !== undefined) setAmount(String(existing));
          }}
          className="w-full h-12 px-3 mb-4 bg-bg-elevated rounded-card border border-border-subtle text-text-primary focus:outline-none focus:border-accent text-center font-mono [color-scheme:dark]"
        />
        <label htmlFor="payment-amount" className="text-xs text-text-secondary mb-1 block">{t('Amount')} *</label>
        <input
          id="payment-amount"
          data-testid="payment-amount-input"
          type="number"
          inputMode="decimal"
          min="0"
          autoFocus
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()}
          className="w-full h-12 px-3 mb-4 bg-bg-elevated rounded-card border border-border-subtle text-text-primary focus:outline-none focus:border-accent text-center font-mono text-lg"
        />
        <div className="flex gap-2">
          <PillButton variant="secondary" className="flex-1" onClick={onClose}>{t('Cancel')}</PillButton>
          <PillButton data-testid="save-payment-btn" variant="primary" className="flex-1" onClick={save} disabled={!isValid}>{t('Save')}</PillButton>
        </div>
      </div>
    </div>
  );
}

function DayWorkoutsList({ date, dayWorkouts, onDelete, onStart, onFinish }: any) {
  const { routines, addDayWorkout } = useStore();
  const [showAddRoutine, setShowAddRoutine] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const paidToday = useStore((s) => s.payments.filter((p) => p.date === date).reduce((sum, p) => sum + p.amount, 0));

  const inProgressWorkout = dayWorkouts.find((w: any) => w.status === 'in_progress');
  
  const handleAddRoutine = (routine: Routine) => {
    const exercises: CompletedExercise[] = routine.exercises.map((ex) => ({
      id: ex.id,
      name: ex.name,
      targetSets: ex.targetSets,
      targetReps: ex.targetReps,
      restSeconds: ex.restSeconds,
      toFailure: ex.toFailure,
      isCompleted: false,
      completedSets: [],
      supersetId: ex.supersetId,
    }));
    
    const dayWorkout: DayWorkout = {
      id: generateId(),
      routineId: routine.id,
      routineName: routine.name,
      date,
      exercises,
      status: 'pending',
      startedAt: null,
      completedAt: null,
    };
    
    addDayWorkout(dayWorkout);
    setShowAddRoutine(false);
  };
  
  if (inProgressWorkout) return <WorkoutRunner workout={inProgressWorkout} onFinish={onFinish} />;
  
  return (
    <div className="flex-1 px-4">
      <div className="flex items-center justify-between mb-4">
        <h2 data-testid="date-title" className="text-lg font-semibold text-text-primary">
          {formatDisplayDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}
        </h2>
        <span data-testid="day-workouts-count" className="text-sm text-text-secondary">{t('%1 routines', dayWorkouts.length)}</span>
      </div>

      <button
        data-testid="gym-payment-btn"
        type="button"
        onClick={() => setShowPayment(true)}
        className="mb-4 h-9 px-3 inline-flex items-center gap-2 rounded-card border border-pay/50 text-pay text-xs active:scale-95"
      >
        <Wallet className="w-4 h-4" />
        {paidToday > 0 ? t('Fee paid: %1', formatMoney(paidToday)) : t('Gym payment')}
      </button>
      {showPayment && <PaymentModal date={date} onClose={() => setShowPayment(false)} />}

      {dayWorkouts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-bg-surface flex items-center justify-center mb-4">
            <Plus className="w-8 h-8 text-text-secondary" />
          </div>
          <p className="text-text-secondary mb-4">{t('No routines for this day')}</p>
          <PillButton data-testid="add-routine-btn" variant="primary" onClick={() => setShowAddRoutine(true)}>
            <Plus className="w-4 h-4 mr-2" />{t('Add routine')}
          </PillButton>
        </div>
      ) : (
        <div data-testid="day-workouts-list" className="flex flex-col gap-3">
          {dayWorkouts.map((workout: any) => (
            <div key={workout.id} data-testid={`workout-card-${workout.id}`} className="p-4 rounded-card bg-bg-surface border border-border-subtle">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-text-primary font-semibold">{workout.routineName}</h3>
                  <p className="text-text-secondary text-sm">{t('%1 exercises', workout.exercises.length)}</p>
                </div>
                <div className="flex gap-2">
                  {workout.status === 'completed' ? (
                    <span className="px-3 py-1 rounded-full bg-accent/20 text-accent text-sm">{t('Completed')}</span>
                  ) : (
                    <PillButton data-testid="start-workout-btn" variant="primary" size="sm" onClick={() => onStart(workout.id)}>
                      <Play className="w-4 h-4 mr-1" />{t('Start')}
                    </PillButton>
                  )}
                  <button data-testid="delete-workout-btn" aria-label={t('Delete routine')} onClick={() => onDelete(workout.id)} className="p-2 rounded-full text-text-secondary hover:text-danger">×</button>
                </div>
              </div>
            </div>
          ))}
          <PillButton variant="secondary" onClick={() => setShowAddRoutine(true)}>
            <Plus className="w-4 h-4 mr-2" />{t('Add another routine')}
          </PillButton>
        </div>
      )}
      
      {showAddRoutine && (
        <div className="fixed inset-0 bg-bg-deep/80 z-[60] flex items-end justify-center">
          <div data-testid="select-routine-modal" className="w-full max-w-lg bg-bg-surface rounded-t-card p-4 max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-text-primary mb-4">{t('Select routine')}</h3>
            {routines.length === 0 ? (
              <p className="text-text-secondary text-center py-4">{t('No routines yet. Create one first.')}</p>
            ) : (
              <div className="flex flex-col gap-2">
                {routines.map((routine: any) => (
                  <button key={routine.id} data-testid={`routine-option-${routine.id}`} onClick={() => handleAddRoutine(routine)} className="p-4 rounded-card bg-bg-elevated text-left hover:bg-border-subtle">
                    <h4 className="text-text-primary font-medium">{routine.name}</h4>
                    <p className="text-text-secondary text-sm">{t('%1 exercises', routine.exercises.length)}</p>
                  </button>
                ))}
              </div>
            )}
            <PillButton variant="secondary" className="w-full mt-4" onClick={() => setShowAddRoutine(false)}>{t('Cancel')}</PillButton>
          </div>
        </div>
      )}
    </div>
  );
}

function WorkoutRunner({ workout, onFinish }: any) {
  const { dayWorkouts, routines, completeSet } = useStore();
  const currentWorkout = dayWorkouts.find((w: any) => w.id === workout.id) || workout;
  const currentRoutine = routines.find((r) => r.id === currentWorkout.routineId);
  const supersets = currentRoutine?.supersets || [];
  
  const [activeTimer, setActiveTimer] = useState<{ time: number; total: number; active: boolean } | null>(() => {
    try {
      const saved = localStorage.getItem('logboxgym_timer');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.active && parsed.total > 0) {
          const elapsed = Math.floor((Date.now() - parsed.startedAt) / 1000);
          const remaining = Math.max(0, parsed.time - elapsed);
          if (remaining > 0) {
            return { time: remaining, total: parsed.total, active: true };
          }
        }
      }
    } catch {}
    return null;
  });
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const intervalRef = useRef<number | null>(null);
  
  const currentExercise = currentWorkout.exercises[exerciseIndex];
  
  const allCompleted = currentWorkout.exercises.every((e: any) => e.isCompleted);
  
  const getSupersetForExercise = (exerciseId: string) => {
    return supersets.find(s => s.exerciseIds.includes(exerciseId));
  };
  
  const getSupersetProgress = (supersetId: string) => {
    const superset = supersets.find(s => s.id === supersetId);
    if (!superset) return { completed: 0, total: 0, percent: 0 };
    
    const exercises = superset.exerciseIds
      .map(id => currentWorkout.exercises.find((e: any) => e.id === id))
      .filter(Boolean);
    
    const completed = exercises.filter((e: any) => e.isCompleted).length;
    const total = exercises.length;
    const percent = total > 0 ? (completed / total) * 100 : 0;
    
    return { completed, total, percent };
  };
  
  const getCurrentSuperset = () => {
    if (!currentExercise) return null;
    return getSupersetForExercise(currentExercise.id);
  };
  
  useEffect(() => {
    if (activeTimer && activeTimer.active) {
      localStorage.setItem('logboxgym_timer', JSON.stringify({ ...activeTimer, startedAt: Date.now() }));
      intervalRef.current = window.setInterval(() => {
        setActiveTimer(prev => {
          if (!prev || prev.time <= 0) {
            clearInterval(intervalRef.current!);
            localStorage.removeItem('logboxgym_timer');
            playBeep();
            return { ...prev, active: false };
          }
          if (prev.time <= 4 && prev.time > 0) playCountdown();
          const next = { ...prev, time: prev.time - 1 };
          localStorage.setItem('logboxgym_timer', JSON.stringify({ ...next, startedAt: Date.now() }));
          return next;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [activeTimer?.active]);
  
  const playBeep = () => {
    try { const ctx = new AudioContext(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.connect(gain); gain.connect(ctx.destination); osc.frequency.value = 1000; gain.gain.value = 0.3; osc.start(); setTimeout(() => { osc.stop(); ctx.close(); }, 200); } catch {}
  };
  
  const playCountdown = () => {
    try { const ctx = new AudioContext(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.connect(gain); gain.connect(ctx.destination); osc.frequency.value = 600; gain.gain.value = 0.2; osc.start(); setTimeout(() => { osc.stop(); ctx.close(); }, 100); } catch {}
  };
  
  const completeCurrentSet = () => {
    if (!weight) return;
    
    const repsValue = currentExercise.toFailure ? parseInt(reps || '0') : currentExercise.targetReps;
    
    if (currentExercise.toFailure && (!reps || parseInt(reps) <= 0)) return;
    
    completeSet(workout.id, currentExercise.id, { 
      weight: parseFloat(weight), 
      reps: repsValue 
    });
    
    setWeight('');
    setReps('');
    
    const newTimer = { time: currentExercise.restSeconds, total: currentExercise.restSeconds, active: true };
    setActiveTimer(newTimer);
  };
  
  const skipTimer = () => {
    setActiveTimer(null);
    localStorage.removeItem('logboxgym_timer');
    if (intervalRef.current) clearInterval(intervalRef.current);
  };
  
  const handleFinish = () => {
    skipTimer();
    onFinish(currentWorkout.id);
  };
  
  if (!currentExercise) return null;
  
  const completedSetsCount = currentExercise.completedSets?.length || 0;
  const progressPercent = currentExercise.targetSets > 0 ? (completedSetsCount / currentExercise.targetSets) * 100 : 0;
  const nextSetNumber = completedSetsCount + 1;
  const lastSet: CompletedSet | undefined = currentExercise.completedSets?.[completedSetsCount - 1];
  // Peso corporal se guarda como weight = 0
  const isBodyweight = weight !== '' && parseFloat(weight) === 0;
  
  return (
    <div className="flex-1 px-4">
      <div className="flex items-center justify-between mb-4">
        <h2 data-testid="workout-routine-name" className="text-lg font-semibold text-text-primary">{currentWorkout.routineName}</h2>
        <PillButton data-testid="finish-workout-btn" variant="danger" size="sm" onClick={handleFinish} className="!min-h-0 !min-w-0 h-7 px-2.5 text-xs uppercase tracking-wider">
          <X className="w-3 h-3 mr-1" />{t('Finish')}
        </PillButton>
      </div>
      
      <div data-testid="exercise-tabs" className="mb-4">
        {supersets.length > 0 && (
          <div data-testid="superset-badges" className="flex flex-wrap gap-2 mb-3">
            {supersets.map((superset) => {
              const progress = getSupersetProgress(superset.id);
              const isComplete = progress.completed === progress.total;
              const isActive = currentExercise && superset.exerciseIds.includes(currentExercise.id);
              
              return (
                <div 
                  key={superset.id}
                  data-testid={`superset-badge-${superset.id}`}
                  className={`px-3 py-2 rounded-card text-xs font-medium flex items-center gap-2 ${
                    isComplete
                      ? 'bg-success/20 border border-success/50 text-success'
                      : isActive 
                        ? 'bg-accent/20 border border-accent text-accent' 
                        : 'bg-bg-elevated border border-border-subtle text-text-secondary'
                  }`}
                >
                  {isComplete ? <Check className="w-3 h-3" /> : <Link className="w-3 h-3" />}
                  <span>{superset.name}</span>
                  <span className="font-mono">{progress.completed}/{progress.total}</span>
                </div>
              );
            })}
          </div>
        )}
        
        <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
          {currentWorkout.exercises.map((ex: any, i: number) => {
            const superset = getSupersetForExercise(ex.id);
            const isSupersetExercise = !!superset;
            const supersetIndex = isSupersetExercise 
              ? superset!.exerciseIds.indexOf(ex.id) + 1
              : 0;
            const totalInSuperset = isSupersetExercise ? superset!.exerciseIds.length : 0;
            const supersetComplete = isSupersetExercise && getSupersetProgress(superset!.id).completed === getSupersetProgress(superset!.id).total;
            
            return (
              <button 
                key={ex.id}
                data-testid={`exercise-tab-${ex.id}`}
                onClick={() => setExerciseIndex(i)}
                className={`flex-shrink-0 px-3 py-2 rounded-full text-sm transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  i === exerciseIndex 
                    ? 'rounded-card bg-accent/20 border border-accent text-accent' 
                    : ex.isCompleted || supersetComplete
                      ? 'bg-success/20 border border-transparent text-success' 
                      : 'bg-bg-surface border border-transparent text-text-secondary'
                }`}
              >
                {isSupersetExercise && <Link className="w-3 h-3" />}
                {(ex.isCompleted || supersetComplete) && <Check className="w-3 h-3" />}
                <span className="max-w-[100px] truncate">{ex.name}</span>
                {isSupersetExercise && (
                  <span className="text-xs opacity-70">{supersetIndex}/{totalInSuperset}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      
      {activeTimer && (
        // Misma mira redonda que la lectura de Poder
        <div data-testid="rest-timer" className="mb-4 flex flex-col items-center gap-3 text-accent">
          <div className="relative w-56 flex items-center justify-center">
            <span aria-hidden="true" className="absolute left-0 text-xl">▶</span>
            <span aria-hidden="true" className="absolute right-0 text-xl">◀</span>
            <div className="power-reading relative w-40 h-40 rounded-[50%] border-[6px] border-accent overflow-hidden flex flex-col items-center justify-center gap-1 bg-bg-deep/40">
              <p className="text-xs uppercase tracking-widest text-text-secondary">{t('Rest')}</p>
              <p className="font-display text-3xl">{formatTime(activeTimer.time)}</p>
              <span aria-hidden="true" className="absolute bottom-2 text-base">▲</span>
            </div>
          </div>
          <div className="flex justify-center gap-2">
            <PillButton size="sm" className="!min-h-0 !min-w-0 h-7 w-12 px-0 text-xs" onClick={() => setActiveTimer(prev => prev ? { ...prev, time: prev.time + 15 } : null)}>+15s</PillButton>
            <PillButton data-testid="skip-timer-btn" variant="danger" size="sm" className="!min-h-0 !min-w-0 h-7 w-12 px-0" onClick={skipTimer} aria-label={t('Skip')}><X className="w-4 h-4" /></PillButton>
          </div>
        </div>
      )}
      
      <div data-testid="current-exercise-card" className="p-4 rounded-card bg-bg-surface border border-border-subtle">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-xl font-bold text-text-primary">{currentExercise.name}</h3>
          {getCurrentSuperset() && (
            <span data-testid="current-superset-badge" className="px-2 py-0.5 rounded-full bg-accent/20 text-accent text-xs font-medium flex items-center gap-1">
              <Link className="w-3 h-3" />{getCurrentSuperset()!.name}
            </span>
          )}
          {currentExercise.toFailure && (
            <span className="px-2 py-0.5 rounded-full bg-accent/20 text-accent text-xs font-medium flex items-center gap-1">
              <Zap className="w-3 h-3" />{t('To failure')}
            </span>
          )}
        </div>
        <p className="text-text-secondary mb-2">
          {t('%1/%2 sets × %3 reps', completedSetsCount, currentExercise.targetSets, currentExercise.targetReps)}
        </p>
        
        {getCurrentSuperset() && (() => {
          const supersetProgress = getSupersetProgress(getCurrentSuperset()!.id);
          const isComplete = supersetProgress.completed === supersetProgress.total;
          return (
            <div data-testid="superset-progress" className={`mb-3 p-2 rounded-card ${isComplete ? 'bg-success/10 border border-success/30' : 'bg-accent/10 border border-accent/30'}`}>
              <div className="flex items-center justify-between text-xs">
                <span className={`font-medium ${isComplete ? 'text-success' : 'text-accent'}`}>
                  {isComplete ? t('Superset completed!') : t('Superset progress')}
                </span>
                <span className={`font-mono ${isComplete ? 'text-success' : 'text-accent'}`}>
                  {t('%1/%2 exercises', supersetProgress.completed, supersetProgress.total)}
                </span>
              </div>
              <div className="mt-2 h-2 bg-bg-elevated rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${isComplete ? 'bg-success' : 'bg-accent'}`}
                  style={{ width: `${supersetProgress.percent}%` }}
                />
              </div>
            </div>
          );
        })()}
        
        <div data-testid="exercise-progress" className="mb-4">
          <div className="flex justify-between text-xs text-text-secondary mb-1">
            <span>{t('Set progress')}</span>
            <span>{completedSetsCount}/{currentExercise.targetSets}</span>
          </div>
          <div className="h-3 bg-bg-elevated rounded-full overflow-hidden">
            <div className="h-full bg-accent transition-all duration-300" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
        
        {completedSetsCount > 0 && (
          <div className="mb-4">
            <p className="text-xs text-text-secondary mb-2">{t('Completed sets:')}</p>
            <div className="flex flex-wrap gap-2">
              {currentExercise.completedSets.map((set: CompletedSet) => (
                <div key={set.setNumber} className="px-3 py-2 rounded-card bg-bg-elevated border border-border-subtle">
                  <span className="text-xs text-text-secondary">{t('Set %1', set.setNumber)}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-bold text-accent">{set.weight === 0 ? t('BW') : `${set.weight}kg`}</span>
                    <span className="text-xs text-text-secondary">×{set.reps}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="mb-4">
          <p className="text-xs text-text-secondary mb-2">{t('Set %1 of %2', nextSetNumber, currentExercise.targetSets)}</p>
          
          <label htmlFor="weight-input" className="text-xs text-text-secondary mb-1 block">{t('Weight (kg)')} *</label>
          {/* Input flexible; los botones tienen ancho fijo e igual entre sí */}
          <div className="flex gap-2 mb-3">
            <input
              id="weight-input"
              data-testid="weight-input"
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="flex-1 min-w-0 h-10 px-3 bg-bg-elevated rounded-card border border-border-subtle text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-accent text-center font-mono"
            />
            {/* Si la serie anterior fue con peso corporal, "Peso corporal" ya cubre repetirla */}
            {lastSet && lastSet.weight > 0 && (
              <button
                data-testid="repeat-weight-btn"
                type="button"
                onClick={() => setWeight(String(lastSet.weight))}
                className="w-20 shrink-0 h-10 px-1 leading-tight rounded-card border border-border-subtle text-xs text-text-secondary active:scale-95"
              >
                {t('Repeat %1kg', lastSet.weight)}
              </button>
            )}
            <button
              data-testid="bodyweight-btn"
              type="button"
              aria-pressed={isBodyweight}
              onClick={() => setWeight(isBodyweight ? '' : '0')}
              className={`w-20 shrink-0 h-10 px-1 leading-tight rounded-card border text-xs active:scale-95 ${isBodyweight ? 'border-accent text-accent' : 'border-border-subtle text-text-secondary'}`}
            >
              {t('Bodyweight')}
            </button>
          </div>

          {currentExercise.toFailure && (
            <div className="mb-3">
              <label className="text-xs text-text-secondary mb-1 block">{t('Reps achieved')} *</label>
              <input
                data-testid="reps-input"
                type="number"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="0"
                className="w-full h-10 px-3 bg-bg-elevated rounded-card border border-border-subtle text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-accent text-center font-mono"
              />
            </div>
          )}
        </div>
        
        <PillButton 
          data-testid="complete-set-btn" 
          variant="primary" 
          className="w-full" 
          onClick={completeCurrentSet} 
          disabled={currentExercise.isCompleted || !weight || (currentExercise.toFailure && !reps)}
        >
          <Check className="w-4 h-4 mr-1" />
          {currentExercise.isCompleted ? t('Completed') : t('Complete set')}
        </PillButton>
      </div>
      
      {allCompleted && (
        <div data-testid="workout-completed" className="mt-6 p-4 rounded-card bg-accent/20 border border-accent/30 text-center">
          <p className="text-accent font-semibold mb-2">{t('Routine completed!')}</p>
          <PillButton variant="primary" onClick={handleFinish}>{t('Finish')}</PillButton>
        </div>
      )}
    </div>
  );
}
