
"use client";

import { useMemo, useCallback } from 'react';
import type { WorkoutSet } from '@/lib/types';
import { useFirestore, useCollection, useUser } from '@/firebase';
import { collection, doc, addDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useExerciseLog } from './use-exercise-log';

export function useSetHistory(userId?: string, exerciseId?: string) {
  const firestore = useFirestore();
  const { isCompleted, toggleComplete } = useExerciseLog(userId);

  const setsCollectionRef = useMemo(() => {
    if (!firestore || !userId) return null;
    return collection(firestore, `users/${userId}/workoutSets`);
  }, [firestore, userId]);

  const setsQuery = useMemo(() => {
    if (!setsCollectionRef || !exerciseId) return null;
    return query(setsCollectionRef, where("exerciseId", "==", exerciseId));
  }, [setsCollectionRef, exerciseId]);
  
  const { data: sets, loading: isLoaded } = useCollection<WorkoutSet>(setsQuery);

  const bestSet = useMemo(() => {
    if (!sets || sets.length === 0) return null;
    // Determine the best set (e.g., highest weight, then most reps)
    return [...sets].sort((a, b) => {
        if (a.weight !== b.weight) {
            return b.weight - a.weight;
        }
        return b.reps - a.reps;
    })[0];
  }, [sets]);


  const addSet = useCallback((newSet: Omit<WorkoutSet, 'id' | 'date'>) => {
    if (!setsCollectionRef || !exerciseId) return;

    const workoutSet = {
      ...newSet,
      date: new Date().toISOString(), // Use client-side timestamp for consistency in sorting
    };
    
    addDoc(setsCollectionRef, workoutSet)
      .then(() => {
        // Automatically mark the exercise as completed for today if it's not already
        if (!isCompleted(exerciseId)) {
          toggleComplete(exerciseId);
        }
      })
      .catch((error) => {
        console.error("Failed to save set history to Firestore", error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: setsCollectionRef.path,
            operation: 'create',
            requestResourceData: workoutSet,
        }));
      });

  }, [setsCollectionRef, exerciseId, isCompleted, toggleComplete]);

  return { isLoaded: !isLoaded, sets, addSet, bestSet };
}
