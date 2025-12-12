
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { WorkoutPlan } from '@/ai/flows/get-workout-plan';
import { differenceInDays, parseISO } from 'date-fns';
import { useFirestore, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const PLAN_DOC_ID = 'active'; // Use a consistent ID for the user's active plan

export function useWorkoutPlan(userId?: string) {
  const firestore = useFirestore();
  const [dayOffset, setDayOffset] = useState(0);
  
  const planRef = useMemo(() => {
    if (!firestore || !userId) return null;
    return doc(firestore, `users/${userId}/workoutPlans/${PLAN_DOC_ID}`);
  }, [firestore, userId]);
  
  // Storing the entire plan object in a single document.
  const { data: planState, loading: isLoaded } = useDoc<{plan: WorkoutPlan, startDate: string}>(planRef);
  
  const activePlan = planState?.plan;
  const startDate = planState?.startDate;

  const savePlan = useCallback((plan: WorkoutPlan) => {
    if (!planRef) return;
    const newPlanState = {
      plan,
      startDate: new Date().toISOString()
    };
    setDoc(planRef, newPlanState)
        .catch(err => {
            console.error("Failed to save workout plan", err);
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: planRef.path,
                operation: 'create',
                requestResourceData: newPlanState
            }));
        });
  }, [planRef]);

  const clearPlan = useCallback(() => {
     if (!planRef) return;
     // Clearing the plan by setting it to an empty object
     setDoc(planRef, { plan: null, startDate: null })
        .catch(err => {
            console.error("Failed to clear workout plan", err);
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: planRef.path,
                operation: 'update',
                requestResourceData: { plan: null, startDate: null }
            }));
        });
  }, [planRef]);
  
  const naturalDayIndex = startDate ? differenceInDays(new Date(), parseISO(startDate)) : 0;

  // This part remains client-side state, which is fine as it's just for UI navigation
  const advanceDay = useCallback(() => {
      setDayOffset(prevOffset => prevOffset + 1);
  }, []);

  const regressDay = useCallback(() => {
      setDayOffset(prevOffset => {
          return (naturalDayIndex + prevOffset > 0) ? prevOffset - 1 : prevOffset;
      });
  }, [naturalDayIndex]);
  
  const currentDayIndex = naturalDayIndex + dayOffset;

  return {
    isLoaded: !isLoaded,
    activePlan,
    startDate,
    savePlan,
    clearPlan,
    currentDayIndex,
    advanceDay,
    regressDay,
  };
}
