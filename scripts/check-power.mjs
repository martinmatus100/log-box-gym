// Autochequeo de la fórmula del nivel de poder. Uso: npm run power:check
import assert from 'node:assert/strict';
import { computePowerHistory, getRank } from '../src/features/power/power.ts';

const set = (weight, reps) => ({ setNumber: 1, weight, reps, isCompleted: true });
const ex = (name, sets, toFailure = false) => ({
  id: name, name, targetSets: 1, targetReps: 1, restSeconds: 0, toFailure, isCompleted: true, completedSets: sets,
});
const workout = (id, completedAt, exercises, status = 'completed') => ({
  id, routineId: 'r', routineName: 'R', date: `2026-12-0${completedAt}`, status, startedAt: 0, completedAt, exercises,
});

// Ejemplo de la propuesta: 4×10 con 20kg + 3×8 con 40kg = (800 + 960) / 10 = 176. Primera vez: sin récords.
const first = workout('a', 1, [ex('A', Array(4).fill(set(20, 10))), ex('B', Array(3).fill(set(40, 8)))]);
// Segunda: A 20×10 = 20; B 45×8 = 36 y récord (+50); C peso corporal 5 reps al fallo = 20×5/10 + 5×2 = 20
const second = workout('b', 2, [ex('A', [set(20, 10)]), ex('B', [set(45, 8)]), ex('C', [set(0, 5)], true)]);
// Las rutinas sin terminar no cuentan
const pending = workout('c', 3, [ex('A', [set(100, 100)])], 'pending');
// Datos viejos: completedSets que no es una lista se ignora sin romper
const legacy = workout('d', 0, [{ ...ex('A', []), completedSets: 3 }]);

const history = computePowerHistory([second, pending, first, legacy]).filter((e) => e.workoutId !== 'd');
assert.deepEqual(history.map((e) => e.gained), [176, 126]);
assert.deepEqual(history.map((e) => e.records), [0, 1]);
assert.equal(history[1].total, 302);
assert.equal(getRank(0).current.name, 'Earthling');
assert.equal(getRank(500).current.name, 'Martial artist');
assert.equal(getRank(1e9).next, null);
console.log('power OK');
