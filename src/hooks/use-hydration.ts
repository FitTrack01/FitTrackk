
"use client";

import { useCallback, useMemo } from 'react';
import { isToday, parseISO } from 'date-fns';
import { useFirestore, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type HydrationState = {
  id: string; // The user's UID
  intake: number;
  date: string; // ISO date string
};

const DAILY_GOAL = 2000; // 2000ml goal

export function useHydration(userId?: string) {
  const firestore = useFirestore();
  const goal = DAILY_GOAL;

  const hydrationRef = useMemo(() => {
      if (!firestore || !userId) return null;
      // We use a consistent document ID for the daily state.
      // 'daily' is fine since the date is stored inside the document.
      return doc(firestore, `users/${userId}/hydration/daily`);
  }, [firestore, userId]);
  
  const { data: hydrationState, loading: isLoaded } = useDoc<HydrationState>(hydrationRef);

  // Check if the loaded state is from today, otherwise treat as 0.
  const todaysIntake = (hydrationState?.date && isToday(parseISO(hydrationState.date))) ? hydrationState.intake : 0;

  const updateIntake = useCallback((newIntake: number) => {
    if (!hydrationRef) return;
    
    const newState: HydrationState = {
      id: 'daily',
      intake: newIntake,
      date: new Date().toISOString(),
    };

    setDoc(hydrationRef, newState, { merge: true })
      .catch((error) => {
        console.error(`Failed to update hydration`, error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: hydrationRef.path,
            operation: 'update',
            requestResourceData: newState,
        }));
      });
  }, [hydrationRef]);

  const addIntake = useCallback((amount: number) => {
    updateIntake(todaysIntake + amount);
  }, [todaysIntake, updateIntake]);
  
  const resetIntake = useCallback(() => {
    updateIntake(0);
  }, [updateIntake]);

  const percentage = (todaysIntake / goal) * 100;

  return { intake: todaysIntake, addIntake, resetIntake, goal, percentage, isLoaded: !isLoaded };
}
