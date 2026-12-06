import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Routine, DayWorkout, TimerState, AppSettings, CompletedExercise, CompletedSet, GymPayment } from '../shared/types';
import { zustandStorage } from '../shared/utils/storage';
import { formatDate } from '../shared/utils/format';

interface AppState {
  routines: Routine[];
  dayWorkouts: DayWorkout[];
  payments: GymPayment[];
  selectedDate: string;
  activeTimer: TimerState | null;
  settings: AppSettings;
  
  selectDate: (date: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  setState: (state: Partial<AppState>) => void;
  
  addRoutine: (routine: Routine) => void;
  updateRoutine: (routine: Routine) => void;
  deleteRoutine: (id: string) => void;
  
  addDayWorkout: (dayWorkout: DayWorkout) => void;
  updateDayWorkout: (id: string, updates: Partial<DayWorkout>) => void;
  deleteDayWorkout: (id: string) => void;
  getDayWorkoutsForDate: (date: string) => DayWorkout[];

  addPayment: (payment: GymPayment) => void;
  deletePayment: (id: string) => void;

  startWorkout: (dayWorkoutId: string) => void;
  finishWorkout: (dayWorkoutId: string) => void;
  completeSet: (dayWorkoutId: string, exerciseId: string, setData: { weight: number; reps: number }) => void;
  completeExercise: (dayWorkoutId: string, exerciseId: string) => void;
  updateExerciseInWorkout: (dayWorkoutId: string, exerciseId: string, updates: Partial<CompletedExercise>) => void;
  
  startTimer: (timer: TimerState) => void;
  updateTimer: (timer: Partial<TimerState>) => void;
  stopTimer: () => void;
  
  getWorkoutDates: () => string[];
  getCompletedWorkouts: () => DayWorkout[];
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      routines: [],
      dayWorkouts: [],
      payments: [],
      selectedDate: formatDate(new Date()),
      activeTimer: null,
      settings: {
        restTimerDuration: 120,
        weightUnit: 'kg',
        roundDuration: 180,
      },

      selectDate: (date) => set({ selectedDate: date }),

      setState: (state) => set((prev) => ({ ...prev, ...state })),

      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),

      addRoutine: (routine) => set((state) => ({
        routines: [...state.routines, routine]
      })),

      updateRoutine: (routine) => set((state) => ({
        routines: state.routines.map((r) => r.id === routine.id ? routine : r)
      })),

      deleteRoutine: (id) => set((state) => ({
        routines: state.routines.filter((r) => r.id !== id)
      })),

      addDayWorkout: (dayWorkout) => set((state) => ({
        dayWorkouts: [...state.dayWorkouts, dayWorkout]
      })),

      updateDayWorkout: (id, updates) => set((state) => ({
        dayWorkouts: state.dayWorkouts.map((w) => w.id === id ? { ...w, ...updates } : w)
      })),

      deleteDayWorkout: (id) => set((state) => ({
        dayWorkouts: state.dayWorkouts.filter((w) => w.id !== id)
      })),

      getDayWorkoutsForDate: (date) => {
        return get().dayWorkouts.filter((w) => w.date === date);
      },

      // Un pago por día: guardar en una fecha que ya tiene pago lo reemplaza
      addPayment: (payment) => set((state) => ({
        payments: [...state.payments.filter((p) => p.date !== payment.date), payment]
      })),

      deletePayment: (id) => set((state) => ({
        payments: state.payments.filter((p) => p.id !== id)
      })),

      startWorkout: (dayWorkoutId) => {
        set((state) => ({
          dayWorkouts: state.dayWorkouts.map((w) => 
            w.id === dayWorkoutId 
              ? { ...w, status: 'in_progress', startedAt: Date.now() }
              : w
          )
        }));
      },

      finishWorkout: (dayWorkoutId) => {
        set((state) => ({
          dayWorkouts: state.dayWorkouts.map((w) =>
            w.id === dayWorkoutId && w.status !== 'completed'
              ? { ...w, status: 'completed', completedAt: Date.now() }
              : w
          )
        }));
      },

      completeExercise: (dayWorkoutId, exerciseId) => {
        set((state) => ({
          dayWorkouts: state.dayWorkouts.map((w) => 
            w.id === dayWorkoutId 
              ? { 
                  ...w, 
                  exercises: w.exercises.map((e) => 
                    e.id === exerciseId ? { ...e, isCompleted: true } : e
                  )
                }
              : w
          )
        }));
      },

      completeSet: (dayWorkoutId, exerciseId, setData) => {
        set((state) => ({
          dayWorkouts: state.dayWorkouts.map((w) => 
            w.id === dayWorkoutId 
              ? { 
                  ...w, 
                  exercises: w.exercises.map((e) => {
                    if (e.id !== exerciseId) return e;
                    
                    const newSet: CompletedSet = {
                      setNumber: e.completedSets.length + 1,
                      weight: setData.weight,
                      reps: setData.reps,
                      isCompleted: true,
                    };
                    
                    const newCompletedSets = [...e.completedSets, newSet];
                    const isExerciseCompleted = newCompletedSets.length >= e.targetSets;
                    
                    return { 
                      ...e, 
                      completedSets: newCompletedSets,
                      isCompleted: isExerciseCompleted
                    };
                  })
                }
              : w
          )
        }));
      },

      updateExerciseInWorkout: (dayWorkoutId, exerciseId, updates) => {
        set((state) => ({
          dayWorkouts: state.dayWorkouts.map((w) => 
            w.id === dayWorkoutId 
              ? { 
                  ...w, 
                  exercises: w.exercises.map((e) => 
                    e.id === exerciseId ? { ...e, ...updates } : e
                  )
                }
              : w
          )
        }));
      },

      startTimer: (timer) => set({ activeTimer: timer }),

      updateTimer: (updates) => set((state) => ({
        activeTimer: state.activeTimer ? { ...state.activeTimer, ...updates } : null
      })),

      stopTimer: () => set({ activeTimer: null }),

      getWorkoutDates: () => {
        return [...new Set(get().dayWorkouts.map((w) => w.date))];
      },

      getCompletedWorkouts: () => {
        return get().dayWorkouts.filter((w) => w.status === 'completed');
      },
    }),
    {
      name: 'logboxgym_store',
      storage: createJSONStorage(() => zustandStorage),
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          const state = persistedState || {};
          return {
            routines: Array.isArray(state.routines) ? state.routines : [],
            dayWorkouts: Array.isArray(state.dayWorkouts) ? state.dayWorkouts : [],
            settings: {
              restTimerDuration: state.settings?.restTimerDuration ?? 120,
              weightUnit: state.settings?.weightUnit ?? 'kg',
              roundDuration: state.settings?.roundDuration ?? 180,
            },
          };
        }
        return persistedState;
      },
      partialize: (state) => ({
        routines: state.routines,
        dayWorkouts: state.dayWorkouts,
        payments: state.payments,
        settings: state.settings,
      }),
      onRehydrateStorage: () => {
        return (state, error) => {
          if (error) {
            console.error('[LogBoxGym] Error al restaurar datos:', error);
          }
        };
      },
    }
  )
);
