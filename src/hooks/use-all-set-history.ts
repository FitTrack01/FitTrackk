
"use client";

import { useMemo } from 'react';
import { collection, query, where } from 'firebase/firestore';
import { useCollection, useFirestore } from '@/firebase';
import type { WorkoutSet } from '@/lib/types';
import { startOfToday } from 'date-fns';

export function useAllSetHistory(userId?: string) {
  const firestore = useFirestore();

  const setsQuery = useMemo(() => {
    if (!firestore || !userId) return null;
    // Query for sets created on or after the beginning of today.
    return query(
        collection(firestore, `users/${userId}/workoutSets`),
        where('date', '>=', startOfToday().toISOString())
    );
  }, [firestore, userId]);
  
  const { data: todaysSets, loading: isLoaded, error } = useCollection<WorkoutSet>(setsQuery);

  return { isLoaded: !isLoaded, todaysSets };
}
