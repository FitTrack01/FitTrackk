
"use client";

import { useCallback, useMemo } from 'react';
import { isSameDay, parseISO } from 'date-fns';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { UserExerciseCompletion } from '@/lib/types';

export function useExerciseLog(userId?: string) {
  const firestore = useFirestore();

  const logCollectionRef = useMemo(() => {
    if (!firestore || !userId) return null;
    return collection(firestore, `users/${userId}/exerciseCompletions`);
  }, [firestore, userId]);
  
  const { data: log, loading: isLoaded } = useCollection<UserExerciseCompletion>(logCollectionRef);

  const toggleComplete = useCallback((exerciseId: string, date: Date = new Date()) => {
    if (!logCollectionRef) return;
    
    const completionEntry = log.find(entry => 
        entry.exerciseId === exerciseId && isSameDay(parseISO(entry.completionDate), date)
    );

    if (completionEntry) {
      // If it's already completed for this date, un-complete it by deleting the document.
      const docRef = doc(logCollectionRef, completionEntry.id);
      deleteDoc(docRef)
        .catch(error => {
            console.error(`Failed to delete completion for exercise ${exerciseId}`, error);
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: docRef.path,
                operation: 'delete'
            }));
        });

    } else {
      // If not completed on this date, mark it as completed by creating a new document.
      const newCompletion: Omit<UserExerciseCompletion, 'id'> = {
        exerciseId,
        isCompleted: true,
        completionDate: date.toISOString(),
      };
      const docRef = doc(logCollectionRef); // Create a new doc with a random ID
      setDoc(docRef, newCompletion)
        .catch(error => {
            console.error(`Failed to create completion for exercise ${exerciseId}`, error);
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: docRef.path,
                operation: 'create',
                requestResourceData: newCompletion,
            }));
        });
    }
  }, [log, logCollectionRef]);
  
  const isCompleted = useCallback((exerciseId: string, date: Date = new Date()) => {
    return log.some(entry => 
        entry.exerciseId === exerciseId && isSameDay(parseISO(entry.completionDate), date)
    );
  }, [log]);

  return { isLoaded: !isLoaded, isCompleted, toggleComplete, log };
}
