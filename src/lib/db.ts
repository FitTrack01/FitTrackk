
import { exercises as staticExercises } from './data';
import type { Exercise } from './types';

// This file now uses the static data from data.ts instead of fetching from Firestore.
// This simplifies the app and removes a source of potential Firestore errors.

export async function getExercises(): Promise<Exercise[]> {
  // Return a promise to maintain the async signature
  return Promise.resolve(staticExercises);
}

export async function getExercise(id: string): Promise<Exercise | null> {
  const exercise = staticExercises.find((ex) => ex.id === id);
  return Promise.resolve(exercise || null);
}

// The addExercise function is no longer needed as we are using a static list.
// If it were needed, it would look something like this, but would not persist
// without a proper backend.
/*
export async function addExercise(exercise: Exercise): Promise<void> {
    staticExercises.push(exercise);
    return Promise.resolve();
}
*/
