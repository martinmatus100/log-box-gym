export type WorkoutMode = 'gym' | 'boxing';

export type DrillType = 'heavy_bag' | 'sparring' | 'shadowboxing' | 'pad_work' | 'speed_bag' | 'footwork';

export interface SupersetGroup {
  id: string;
  name: string;
  exerciseIds: string[];
  restBetweenExercises: number;
}

export interface RoutineExercise {
  id: string;
  name: string;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
  toFailure: boolean;
  supersetId?: string;
}

export interface Routine {
  id: string;
  name: string;
  exercises: RoutineExercise[];
  supersets: SupersetGroup[];
  createdAt: number;
}

export interface CompletedSet {
  setNumber: number;
  weight: number;
  reps: number;
  isCompleted: boolean;
}

export interface CompletedExercise {
  id: string;
  name: string;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
  toFailure: boolean;
  isCompleted: boolean;
  completedSets: CompletedSet[];
  supersetId?: string;
}

export interface DayWorkout {
  id: string;
  routineId: string;
  routineName: string;
  date: string;
  exercises: CompletedExercise[];
  status: 'pending' | 'in_progress' | 'completed';
  startedAt: number | null;
  completedAt: number | null;
}

export interface GymPayment {
  id: string;
  date: string;
  amount: number;
}

export interface TimerState {
  type: 'rest' | 'duration' | 'round';
  active: boolean;
  timeRemaining: number;
  totalTime: number;
  roundNumber?: number;
  totalRounds?: number;
}

export interface AppSettings {
  restTimerDuration: number;
  weightUnit: 'kg' | 'lbs';
  roundDuration: number;
  theme?: 'bardock' | 'vegeta';}

// Textos en inglés: se muestran con t() y se traducen en src/i18n/es_ES.csv
export const DRILL_LABELS: Record<DrillType, string> = {
  heavy_bag: 'Heavy Bag',
  sparring: 'Sparring',
  shadowboxing: 'Shadowboxing',
  pad_work: 'Pad Work',
  speed_bag: 'Speed Bag',
  footwork: 'Footwork',
};

export const REST_TIMER_OPTIONS = [30, 60, 90, 120];
export const ROUND_DURATION_OPTIONS = [30, 60, 90, 120, 180];

export const PRESET_EXERCISES = [
  'Sumo Squat',
  'Dumbbell Bench Press',
  'Dumbbell Bench Flyes',
  'Dumbbell Snatch',
  'Romanian Deadlift',
  'Military Press',
  'Pull-ups',
  'Kettlebell Swings',
  'Dumbbell Bench Curl',
  'Cable Triceps Extensions',
  'Bulgarian Split Squat',
  'Landmine Press',
  'Rear Delt Flyes',
];
