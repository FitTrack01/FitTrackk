
"use client";

import { useCallback, useMemo } from 'react';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { isToday, parseISO } from 'date-fns';

type HabitState = {
  id: string;
  completed: boolean;
  date: string; // ISO date string
};

export function useDailyHabit(habitId: string) {
  const { user } = useUser();
  const firestore = useFirestore();

  const habitRef = useMemo(() => {
    if (!firestore || !user) return null;
    return doc(firestore, `users/${user.uid}/dailyHabits/${habitId}`);
  }, [firestore, user, habitId]);

  const { data: habitState, loading: isLoaded } = useDoc<HabitState>(habitRef);

  const isCompletedToday = habitState?.completed && habitState?.date && isToday(parseISO(habitState.date));

  const toggle = useCallback(async () => {
    if (!habitRef) return;
    
    const newState = !isCompletedToday;
    const newHabitState: HabitState = {
      id: habitId,
      completed: newState,
      date: new Date().toISOString(),
    };

    setDoc(habitRef, newHabitState, { merge: true })
      .catch((error) => {
        console.error(`Failed to update habit ${habitId}`, error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: habitRef.path,
            operation: 'update',
            requestResourceData: newHabitState,
        }));
      });
  }, [habitRef, isCompletedToday, habitId]);
  
  return { isCompleted: isCompletedToday, toggle, isLoaded: !isLoaded };
}
