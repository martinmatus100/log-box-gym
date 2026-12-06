import { useState } from 'react';
import { Plus, Trash2, Edit2, X, Dumbbell, Target, Heart, Zap, Flame, Star, Award, Activity, Users, Shield, Link, Check, ChevronUp, ChevronDown } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { PillButton } from '../../shared/components';
import { Routine, RoutineExercise, SupersetGroup, PRESET_EXERCISES } from '../../shared/types';
import { generateId, formatTime } from '../../shared/utils/format';
import { t } from '../../i18n';

const iconMap: Record<string, React.ReactNode> = {
  dumbbell: <Dumbbell className="w-5 h-5" />,
  target: <Target className="w-5 h-5" />,
  heart: <Heart className="w-5 h-5" />,
  zap: <Zap className="w-5 h-5" />,
  flame: <Flame className="w-5 h-5" />,
  star: <Star className="w-5 h-5" />,
  award: <Award className="w-5 h-5" />,
  activity: <Activity className="w-5 h-5" />,
  users: <Users className="w-5 h-5" />,
  shield: <Shield className="w-5 h-5" />,
};

const defaultIcon = <Dumbbell className="w-5 h-5" />;

function getExerciseIcon(exerciseName: string): React.ReactNode {
  const name = exerciseName.toLowerCase();
  
  if (name.includes('sentadilla') || name.includes('squat')) return iconMap.activity;
  if (name.includes('press') || name.includes('landmine')) return iconMap.target;
  if (name.includes('peso muerto') || name.includes('deadlift')) return iconMap.flame;
  if (name.includes('dominadas') || name.includes('pull-up')) return iconMap.users;
  if (name.includes('kettlebell') || name.includes('swings')) return iconMap.zap;
  if (name.includes('curl')) return iconMap.heart;
  if (name.includes('tríceps') || name.includes('triceps')) return iconMap.zap;
  if (name.includes('vuelos') || name.includes('posteriores') || name.includes('aperturas') || name.includes('fly')) return iconMap.zap;
  if (name.includes('dumbbell') || name.includes('snatch')) return iconMap.dumbbell;
  
  return defaultIcon;
}

export function RoutinesPage() {
  const { routines, addRoutine, updateRoutine, deleteRoutine } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [expandedRoutine, setExpandedRoutine] = useState<string | null>(null);
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);

  return (
    <div className="flex flex-col gap-4 p-4 pb-24">
      <div className="flex items-center justify-between">
        <h1 data-testid="routines-title" className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Dumbbell className="w-6 h-6 text-accent" />
          {t('Routines')}
        </h1>
        <PillButton data-testid="new-routine-btn" variant="primary" onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4 mr-1" />
          {t('New')}
        </PillButton>
      </div>

      {showForm && (
        <RoutineForm
          initialRoutine={editingRoutine || undefined}
          onSave={(routine) => {
            if (editingRoutine) {
              updateRoutine(routine);
            } else {
              addRoutine(routine);
            }
            setShowForm(false);
            setEditingRoutine(null);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingRoutine(null);
          }}
        />
      )}

      <div data-testid="routines-list" className="flex flex-col gap-3">
        {routines.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-bg-surface flex items-center justify-center mb-4">
              <Dumbbell className="w-8 h-8 text-text-secondary" />
            </div>
            <p className="text-text-secondary mb-2">{t('No routines yet')}</p>
            <p className="text-text-secondary text-sm">{t('Create your first routine to get started')}</p>
          </div>
        ) : (
          routines.map((routine) => (
            <RoutineCard
              key={routine.id}
              routine={routine}
              isExpanded={expandedRoutine === routine.id}
              onToggle={() => setExpandedRoutine(expandedRoutine === routine.id ? null : routine.id)}
              onEdit={() => {
                setEditingRoutine(routine);
                setShowForm(true);
              }}
              onDelete={() => deleteRoutine(routine.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface RoutineFormProps {
  initialRoutine?: Routine;
  onSave: (routine: Routine) => void;
  onCancel: () => void;
}

function RoutineForm({ initialRoutine, onSave, onCancel }: RoutineFormProps) {
  const [name, setName] = useState(initialRoutine?.name || '');
  const [exercises, setExercises] = useState<RoutineExercise[]>(initialRoutine?.exercises || []);
  const [supersets, setSupersets] = useState<SupersetGroup[]>(initialRoutine?.supersets || []);
  const [showExerciseForm, setShowExerciseForm] = useState(false);
  const [showSupersetForm, setShowSupersetForm] = useState(false);
  const [editingSuperset, setEditingSuperset] = useState<SupersetGroup | null>(null);

  const handleSave = () => {
    if (!name.trim()) return;
    
    const routine: Routine = {
      id: initialRoutine?.id || generateId(),
      name: name.trim(),
      exercises,
      supersets,
      createdAt: initialRoutine?.createdAt || Date.now(),
    };
    
    onSave(routine);
  };

  const addExercise = (exercise: RoutineExercise) => {
    setExercises([...exercises, exercise]);
    setShowExerciseForm(false);
  };

  const removeExercise = (exerciseId: string) => {
    setExercises(exercises.filter(e => e.id !== exerciseId));
    setSupersets(supersets.map(s => ({
      ...s,
      exerciseIds: s.exerciseIds.filter(id => id !== exerciseId)
    })).filter(s => s.exerciseIds.length >= 2));
  };

  const moveExercise = (exerciseId: string, direction: 'up' | 'down') => {
    const idx = exercises.findIndex(e => e.id === exerciseId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= exercises.length) return;
    const newExercises = [...exercises];
    [newExercises[idx], newExercises[targetIdx]] = [newExercises[targetIdx], newExercises[idx]];
    setExercises(newExercises);
  };

  const addSuperset = (superset: SupersetGroup) => {
    if (editingSuperset) {
      setSupersets(supersets.map(s => s.id === editingSuperset.id ? superset : s));
    } else {
      setSupersets([...supersets, superset]);
    }
    setShowSupersetForm(false);
    setEditingSuperset(null);
  };

  const removeSuperset = (supersetId: string) => {
    const superset = supersets.find(s => s.id === supersetId);
    if (superset) {
      setSupersets(supersets.filter(s => s.id !== supersetId));
      setExercises(exercises.map(ex => 
        superset.exerciseIds.includes(ex.id) 
          ? { ...ex, supersetId: undefined }
          : ex
      ));
    }
  };

  const getSupersetForExercise = (exerciseId: string) => {
    return supersets.find(s => s.exerciseIds.includes(exerciseId));
  };

  const getExercisesNotInSuperset = () => {
    const supersetExerciseIds = supersets.flatMap(s => s.exerciseIds);
    return exercises.filter(e => !supersetExerciseIds.includes(e.id));
  };

  return (
    <div className="p-4 rounded-card bg-bg-surface border border-border-subtle">
      <div className="flex items-center justify-between mb-4">
        <h3 data-testid="routine-form-title" className="text-lg font-semibold text-text-primary">
          {initialRoutine ? t('Edit routine') : t('New routine')}
        </h3>
        <button onClick={onCancel} className="p-2 rounded-full text-text-secondary hover:text-text-primary">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-text-secondary mb-2 block">{t('Name')}</label>
          <input
            data-testid="routine-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Routine name')}
            className="w-full h-12 px-4 bg-bg-elevated rounded-full border border-border-subtle text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-text-secondary">{t('Exercises (%1)', exercises.length)}</label>
            <div className="flex gap-2">
              <button
                data-testid="add-superset-btn"
                onClick={() => {
                  setEditingSuperset(null);
                  setShowSupersetForm(true);
                }}
                className="text-xs text-accent hover:underline flex items-center gap-1"
              >
                <Link className="w-3 h-3" /> {t('Superset')}
              </button>
              <button
                data-testid="add-exercise-btn"
                onClick={() => setShowExerciseForm(true)}
                className="text-xs text-accent hover:underline"
              >
                + {t('Add')}
              </button>
            </div>
          </div>
          <div data-testid="exercises-list" className="flex flex-col gap-2">
            {supersets.map((superset) => (
              <div key={superset.id} className="p-3 rounded-card bg-accent/10 border border-accent/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-accent flex items-center gap-1">
                    <Link className="w-3 h-3" /> {superset.name}
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => {
                      setEditingSuperset(superset);
                      setShowSupersetForm(true);
                    }} className="p-1 text-text-secondary hover:text-accent">
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button onClick={() => removeSuperset(superset.id)} className="p-1 text-text-secondary hover:text-danger">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  {superset.exerciseIds.map((exId) => {
                    const exercise = exercises.find(e => e.id === exId);
                    if (!exercise) return null;
                    return (
                      <div key={exId} className="flex items-center gap-2 text-sm">
                        <span className="text-accent">{getExerciseIcon(exercise.name)}</span>
                        <span className="text-text-primary">{exercise.name}</span>
                        <span className="text-text-secondary text-xs">{exercise.targetSets}x{exercise.targetReps}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            
            {exercises.map((exercise, exerciseIndex) => {
              const superset = getSupersetForExercise(exercise.id);
              if (superset) return null;
              
              const standaloneIndex = exercises.filter((e, i) => i <= exerciseIndex && !getSupersetForExercise(e.id)).length - 1;
              const standaloneCount = exercises.filter(e => !getSupersetForExercise(e.id)).length;
              
              return (
                <div key={exercise.id} data-testid={`exercise-item-${exercise.id}`} className="flex items-center gap-2 p-3 rounded-full bg-bg-elevated">
                  <div className="flex flex-col">
                    <button
                      onClick={() => moveExercise(exercise.id, 'up')}
                      disabled={standaloneIndex === 0}
                      className="p-0.5 text-text-secondary hover:text-accent disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveExercise(exercise.id, 'down')}
                      disabled={standaloneIndex === standaloneCount - 1}
                      className="p-0.5 text-text-secondary hover:text-accent disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-xs text-text-secondary font-mono w-5 text-center">{standaloneIndex + 1}</span>
                  <span className="text-accent">{getExerciseIcon(exercise.name)}</span>
                  <span className="flex-1 text-text-primary">{exercise.name}</span>
                  <span className="text-text-secondary text-sm">{exercise.targetSets}x{exercise.targetReps}</span>
                  <span className="text-text-secondary text-sm">{formatTime(exercise.restSeconds)}</span>
                  {exercise.toFailure && <span className="text-xs px-2 py-0.5 rounded-full bg-accent/20 text-accent">{t('TF')}</span>}
                  <button onClick={() => removeExercise(exercise.id)} className="p-1 text-text-secondary hover:text-danger">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
            
            {exercises.length === 0 && (
              <p className="text-text-secondary text-sm text-center py-2">{t('No exercises')}</p>
            )}
          </div>
        </div>

        {showExerciseForm && (
          <ExerciseForm
            onSave={addExercise}
            onCancel={() => setShowExerciseForm(false)}
          />
        )}

        {showSupersetForm && (
          <SupersetForm
            exercises={getExercisesNotInSuperset()}
            initialSuperset={editingSuperset}
            onSave={addSuperset}
            onCancel={() => {
              setShowSupersetForm(false);
              setEditingSuperset(null);
            }}
          />
        )}

        <div className="flex gap-2">
          <PillButton data-testid="cancel-routine-btn" variant="secondary" onClick={onCancel}>{t('Cancel')}</PillButton>
          <PillButton data-testid="save-routine-btn" variant="primary" onClick={handleSave} disabled={!name.trim()}>
            {t('Save routine')}
          </PillButton>
        </div>
      </div>
    </div>
  );
}

interface SupersetFormProps {
  exercises: RoutineExercise[];
  initialSuperset?: SupersetGroup | null;
  onSave: (superset: SupersetGroup) => void;
  onCancel: () => void;
}

function SupersetForm({ exercises, initialSuperset, onSave, onCancel }: SupersetFormProps) {
  const [name, setName] = useState(initialSuperset?.name || t('Superset %1', String.fromCharCode(65 + Math.floor(Math.random() * 26))));
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<string[]>(initialSuperset?.exerciseIds || []);
  const [restBetweenExercises, setRestBetweenExercises] = useState(initialSuperset?.restBetweenExercises || 30);

  const toggleExercise = (exerciseId: string) => {
    setSelectedExerciseIds(prev => 
      prev.includes(exerciseId)
        ? prev.filter(id => id !== exerciseId)
        : [...prev, exerciseId]
    );
  };

  const handleSave = () => {
    if (selectedExerciseIds.length < 2) return;
    
    const superset: SupersetGroup = {
      id: initialSuperset?.id || generateId(),
      name: name.trim(),
      exerciseIds: selectedExerciseIds,
      restBetweenExercises,
    };
    
    onSave(superset);
  };

  return (
    <div className="p-4 rounded-card bg-bg-elevated border border-border-subtle">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <Link className="w-4 h-4 text-accent" />
          {initialSuperset ? t('Edit superset') : t('New superset')}
        </h4>
        <button onClick={onCancel} className="p-1 rounded-full text-text-secondary hover:text-text-primary">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <label className="text-xs text-text-secondary mb-1 block">{t('Name')}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Superset name')}
            className="w-full h-10 px-4 bg-bg-deep rounded-full border border-border-subtle text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="text-xs text-text-secondary mb-2 block">
            {t('Select exercises (%1 selected, minimum 2)', selectedExerciseIds.length)}
          </label>
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
            {exercises.map((exercise) => (
              <button
                key={exercise.id}
                onClick={() => toggleExercise(exercise.id)}
                className={`flex items-center gap-2 p-2 rounded-card text-left transition-all ${
                  selectedExerciseIds.includes(exercise.id)
                    ? 'bg-accent/20 border border-accent'
                    : 'bg-bg-surface border border-border-subtle'
                }`}
              >
                <span className="text-accent">{getExerciseIcon(exercise.name)}</span>
                <span className="flex-1 text-sm text-text-primary">{exercise.name}</span>
                {selectedExerciseIds.includes(exercise.id) && (
                  <Check className="w-4 h-4 text-accent" />
                )}
              </button>
            ))}
            {exercises.length === 0 && (
              <p className="text-text-secondary text-sm text-center py-2">{t('No exercises available')}</p>
            )}
          </div>
        </div>

        <div>
          <label className="text-xs text-text-secondary mb-1 block">{t('Rest between exercises')}</label>
          <div className="flex gap-2">
            <button
              onClick={() => setRestBetweenExercises(60)}
              className={`flex-1 h-8 rounded-full text-xs ${
                restBetweenExercises === 60 ? 'bg-accent text-bg-deep' : 'bg-bg-surface text-text-secondary'
              }`}
            >
              1:00
            </button>
            <button
              onClick={() => setRestBetweenExercises(90)}
              className={`flex-1 h-8 rounded-full text-xs ${
                restBetweenExercises === 90 ? 'bg-accent text-bg-deep' : 'bg-bg-surface text-text-secondary'
              }`}
            >
              1:30
            </button>
            <button
              onClick={() => setRestBetweenExercises(120)}
              className={`flex-1 h-8 rounded-full text-xs ${
                restBetweenExercises === 120 ? 'bg-accent text-bg-deep' : 'bg-bg-surface text-text-secondary'
              }`}
            >
              2:00
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <PillButton variant="secondary" size="sm" onClick={onCancel}>{t('Cancel')}</PillButton>
          <PillButton 
            variant="primary" 
            size="sm" 
            onClick={handleSave} 
            disabled={selectedExerciseIds.length < 2}
          >
            {initialSuperset ? t('Save') : t('Create superset')}
          </PillButton>
        </div>
      </div>
    </div>
  );
}

interface ExerciseFormProps {
  initialExercise?: RoutineExercise;
  onSave: (exercise: RoutineExercise) => void;
  onCancel: () => void;
}

function ExerciseForm({ onSave, onCancel }: ExerciseFormProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [customName, setCustomName] = useState('');
  const [targetSets, setTargetSets] = useState(3);
  const [targetReps, setTargetReps] = useState(10);
  const [restSeconds, setRestSeconds] = useState(90);
  const [toFailure, setToFailure] = useState(false);

  const handleSave = () => {
    const name = selectedPreset ? t(selectedPreset) : customName.trim();
    if (!name) return;
    
    const exercise: RoutineExercise = {
      id: generateId(),
      name,
      targetSets,
      targetReps,
      restSeconds,
      toFailure,
    };
    
    onSave(exercise);
  };

  const handlePresetSelect = (preset: string) => {
    setSelectedPreset(preset);
    setCustomName('');
  };

  return (
    <div className="p-4 rounded-card bg-bg-elevated border border-border-subtle">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-text-primary">{t('Add exercise')}</h4>
        <button onClick={onCancel} className="p-1 rounded-full text-text-secondary hover:text-text-primary">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <label className="text-xs text-text-secondary mb-2 block">{t('Preset exercises')}</label>
          <div data-testid="preset-exercises" className="flex flex-wrap gap-2">
            {PRESET_EXERCISES.map((preset) => (
              <button
                key={preset}
                data-testid={`preset-exercise-${preset}`}
                onClick={() => handlePresetSelect(preset)}
                className={`px-3 py-2 rounded-full text-sm flex items-center gap-1 transition-all ${
                  selectedPreset === preset 
                    ? 'bg-accent text-bg-deep' 
                    : 'bg-bg-surface text-text-secondary border border-border-subtle'
                }`}
              >
                <span className="text-accent">{getExerciseIcon(preset)}</span>
                {t(preset)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 h-px bg-border-subtle" />
          <span className="text-text-secondary text-xs">{t('OR')}</span>
          <div className="flex-1 h-px bg-border-subtle" />
        </div>

        <div>
          <label className="text-xs text-text-secondary mb-1 block">{t('Custom exercise')}</label>
          <input
            data-testid="custom-exercise-input"
            type="text"
            value={customName}
            onChange={(e) => {
              setCustomName(e.target.value);
              setSelectedPreset('');
            }}
            placeholder={t('Type the exercise name')}
            className="w-full h-10 px-4 bg-bg-deep rounded-full border border-border-subtle text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="text-xs text-text-secondary mb-1 block">{t('Sets')}</label>
            <div data-testid="sets-control" className="flex items-center gap-2">
              <button onClick={() => setTargetSets(Math.max(1, targetSets - 1))} className="w-8 h-8 rounded-full bg-bg-surface text-text-secondary">-</button>
              <span className="text-text-primary font-mono w-8 text-center">{targetSets}</span>
              <button onClick={() => setTargetSets(targetSets + 1)} className="w-8 h-8 rounded-full bg-bg-surface text-text-secondary">+</button>
            </div>
          </div>
          <div className="flex-1">
            <label className="text-xs text-text-secondary mb-1 block">{t('Reps')}</label>
            <div data-testid="reps-control" className="flex items-center gap-2">
              <button onClick={() => setTargetReps(Math.max(1, targetReps - 1))} className="w-8 h-8 rounded-full bg-bg-surface text-text-secondary">-</button>
              <span className="text-text-primary font-mono w-8 text-center">{targetReps}</span>
              <button onClick={() => setTargetReps(targetReps + 1)} className="w-8 h-8 rounded-full bg-bg-surface text-text-secondary">+</button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="text-sm text-text-secondary">{t('To failure')}</label>
          <button
            data-testid="failure-toggle"
            role="switch"
            aria-checked={toFailure}
            aria-label={t('To failure')}
            onClick={() => setToFailure(!toFailure)}
            className={`w-12 h-7 rounded-full relative transition-all ${toFailure ? 'bg-accent' : 'bg-bg-surface'}`}
          >
            <div className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${toFailure ? 'left-6' : 'left-1'}`} />
          </button>
        </div>

        <div>
          <label className="text-xs text-text-secondary mb-1 block">{t('Rest')}</label>
          <div data-testid="rest-selector" className="flex gap-2">
            <button
              onClick={() => setRestSeconds(90)}
              className={`flex-1 h-10 rounded-full text-sm ${
                restSeconds === 90 ? 'bg-accent text-bg-deep' : 'bg-bg-surface text-text-secondary'
              }`}
            >
              1:30
            </button>
            <button
              onClick={() => setRestSeconds(120)}
              className={`flex-1 h-10 rounded-full text-sm ${
                restSeconds === 120 ? 'bg-accent text-bg-deep' : 'bg-bg-surface text-text-secondary'
              }`}
            >
              2:00
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <PillButton variant="secondary" size="sm" onClick={onCancel}>{t('Cancel')}</PillButton>
          <PillButton 
            data-testid="add-exercise-confirm-btn"
            variant="primary" 
            size="sm" 
            onClick={handleSave} 
            disabled={!selectedPreset && !customName.trim()}
          >
            {t('Add')}
          </PillButton>
        </div>
      </div>
    </div>
  );
}

interface RoutineCardProps {
  routine: Routine;
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function RoutineCard({ routine, isExpanded, onToggle, onEdit, onDelete }: RoutineCardProps) {
  const [activeExercise, setActiveExercise] = useState(0);

  const getSupersetForExercise = (exerciseId: string) => {
    return routine.supersets?.find(s => s.exerciseIds.includes(exerciseId));
  };

  const getSupersetExercises = (superset: SupersetGroup) => {
    return superset.exerciseIds
      .map(id => routine.exercises.find(e => e.id === id))
      .filter(Boolean);
  };

  return (
    <div data-testid={`routine-card-${routine.id}`} className="p-4 rounded-card bg-bg-surface border border-border-subtle">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-accent-glow flex items-center justify-center text-accent">
          <Dumbbell className="w-5 h-5" />
        </div>
        <div className="flex-1" onClick={onToggle}>
          <h3 data-testid="routine-name" className="text-text-primary font-semibold">{routine.name}</h3>
          <p data-testid="routine-exercises-count" className="text-text-secondary text-sm">
            {t('%1 exercises', routine.exercises.length)}
            {routine.supersets && routine.supersets.length > 0 && (
              <span className="ml-2 text-accent">· {routine.supersets.length > 1 ? t('%1 supersets', routine.supersets.length) : t('%1 superset', routine.supersets.length)}</span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button data-testid="edit-routine-btn" onClick={onEdit} className="p-2 rounded-full text-text-secondary hover:text-accent">
            <Edit2 className="w-4 h-4" />
          </button>
          <button data-testid="delete-routine-btn" onClick={onDelete} className="p-2 rounded-full text-text-secondary hover:text-danger">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isExpanded && routine.exercises.length > 0 && (
        <div className="mt-4">
          {routine.supersets && routine.supersets.length > 0 && (
            <div className="mb-3">
              {routine.supersets.map((superset) => (
                <div key={superset.id} className="p-3 rounded-card bg-accent/10 border border-accent/30 mb-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Link className="w-3 h-3 text-accent" />
                    <span className="text-xs font-medium text-accent">{superset.name}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {getSupersetExercises(superset).map((exercise) => exercise && (
                      <div key={exercise.id} className="flex items-center gap-2 text-sm">
                        <span className="text-accent">{getExerciseIcon(exercise.name)}</span>
                        <span className="text-text-primary">{exercise.name}</span>
                        <span className="text-text-secondary text-xs">{exercise.targetSets}x{exercise.targetReps}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex gap-1 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
            {routine.exercises.map((exercise, index) => {
              const superset = getSupersetForExercise(exercise.id);
              if (superset && routine.supersets?.indexOf(superset) !== routine.supersets?.lastIndexOf(superset)) {
                const firstInSuperset = superset.exerciseIds[0];
                if (exercise.id !== firstInSuperset) return null;
              }
              
              return (
                <button
                  key={exercise.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveExercise(index);
                  }}
                  className={`px-3 py-2 rounded-full text-sm whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    activeExercise === index
                      ? 'bg-accent text-bg-deep'
                      : 'bg-bg-elevated text-text-secondary'
                  }`}
                >
                  <span className={activeExercise === index ? 'text-bg-deep' : 'text-accent'}>
                    {getExerciseIcon(exercise.name)}
                  </span>
                  {exercise.name}
                </button>
              );
            })}
          </div>
          {routine.exercises[activeExercise] && (
            <div className="mt-3 p-3 rounded-card bg-bg-elevated">
              <div className="flex items-center gap-3">
                <span className="text-accent">{getExerciseIcon(routine.exercises[activeExercise].name)}</span>
                <span className="flex-1 text-text-primary font-medium">{routine.exercises[activeExercise].name}</span>
                {getSupersetForExercise(routine.exercises[activeExercise].id) && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent/20 text-accent flex items-center gap-1">
                    <Link className="w-3 h-3" /> {t('Superset')}
                  </span>
                )}
              </div>
              <div className="flex gap-4 mt-2 text-sm">
                <span className="text-text-secondary">
                  <span className="text-text-primary font-mono">{routine.exercises[activeExercise].targetSets}</span> {t('sets')}
                </span>
                <span className="text-text-secondary">
                  <span className="text-text-primary font-mono">{routine.exercises[activeExercise].targetReps}</span> reps
                </span>
                <span className="text-text-secondary">
                  {t('Rest')}: <span className="text-text-primary font-mono">{formatTime(routine.exercises[activeExercise].restSeconds)}</span>
                </span>
                {routine.exercises[activeExercise].toFailure && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent/20 text-accent">{t('To failure')}</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
