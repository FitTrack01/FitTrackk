
"use client";

import { useMemo } from 'react';
import { collection, query, where } from 'firebase/firestore';
import { useCollection, useFirestore } from '@/firebase';
import { getExerciseById } from '@/lib/data';
import type { WorkoutSet } from '@/lib/types';

export function useAllSetHistory(userId?: string) {
  const firestore = useFirestore();

  const setsQuery = useMemo(() => {
    if (!firestore || !userId) return null;
    return query(
        collection(firestore, `users/${userId}/workoutSets`)
    );
  }, [firestore, userId]);
  
  const { data: allSets, loading: isLoaded } = useCollection<WorkoutSet>(setsQuery);

  return { isLoaded: !isLoaded, allSets };
}
