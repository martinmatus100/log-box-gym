import type { DayWorkout } from '../../shared/types';

// Nivel de poder: se calcula siempre a partir de las rutinas completadas (no se guarda),
// así que incluye el historial y se recalcula solo si se importa o borra un entrenamiento.

/** Peso que cuenta una serie a peso corporal (weight = 0). */
export const BODYWEIGHT_KG = 20;
/** Bonus por superar la mejor fuerza estimada de un ejercicio. */
export const RECORD_BONUS = 50;
/** Bonus por cada rep de un ejercicio al fallo. */
export const FAILURE_REP_BONUS = 2;

export interface PowerEntry {
  workoutId: string;
  date: string;
  routineName: string;
  gained: number;
  records: number;
  total: number;
}

// Rangos: textos en inglés, traducidos con t() en la pantalla
export const RANKS = [
  { min: 0, name: 'Earthling' },
  { min: 500, name: 'Martial artist' },
  { min: 2000, name: 'Elite soldier' },
  { min: 5000, name: 'Saiyan warrior' },
  { min: 10000, name: 'Super Saiyan' },
  { min: 20000, name: 'Super Saiyan 2' },
  { min: 40000, name: 'Super Saiyan 3' },
  { min: 80000, name: 'Super Saiyan God' },
];

const effectiveWeight = (weight: number) => (weight > 0 ? weight : BODYWEIGHT_KG);

/** Fuerza estimada (1RM, fórmula de Epley). */
const estimatedStrength = (weight: number, reps: number) => effectiveWeight(weight) * (1 + reps / 30);

/** Poder ganado en cada rutina completada, en orden, con el total acumulado. */
export function computePowerHistory(dayWorkouts: DayWorkout[]): PowerEntry[] {
  const best = new Map<string, number>();
  let total = 0;

  return dayWorkouts
    .filter((w) => w.status === 'completed')
    .sort((a, b) => (a.completedAt ?? 0) - (b.completedAt ?? 0))
    .map((w) => {
      let volume = 0;
      let failureReps = 0;
      let records = 0;

      for (const ex of w.exercises) {
        // Datos viejos pueden no tener completedSets como lista (igual que el chequeo de Estadísticas)
        if (!Array.isArray(ex.completedSets)) continue;
        const sets = ex.completedSets.filter((s) => s.reps > 0);
        if (sets.length === 0) continue;

        for (const s of sets) {
          volume += effectiveWeight(s.weight) * s.reps;
          if (ex.toFailure) failureReps += s.reps;
        }

        // Récord: solo si ya había una marca previa (la primera vez solo fija la base)
        const strength = Math.max(...sets.map((s) => estimatedStrength(s.weight, s.reps)));
        const previous = best.get(ex.name);
        if (previous !== undefined && strength > previous) records++;
        if (previous === undefined || strength > previous) best.set(ex.name, strength);
      }

      const gained = Math.round(volume / 10) + records * RECORD_BONUS + failureReps * FAILURE_REP_BONUS;
      total += gained;
      return { workoutId: w.id, date: w.date, routineName: w.routineName, gained, records, total };
    });
}

/** Rango actual y el siguiente (null si ya está en el máximo). */
export function getRank(power: number) {
  const index = RANKS.filter((r) => power >= r.min).length - 1;
  return { current: RANKS[index], next: RANKS[index + 1] ?? null };
}
