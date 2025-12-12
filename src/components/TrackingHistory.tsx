
"use client";

import { useExerciseLog } from "@/hooks/use-exercise-log";
import { getExercises } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format, parseISO, compareDesc } from "date-fns";
import type { Exercise } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { useUser } from "@/firebase";

export function TrackingHistory() {
  const { user } = useUser();
  const { isLoaded, log } = useExerciseLog(user?.uid);
  const exercises = getExercises();

  const completedExercises = log
    .map(item => {
      const exercise = exercises.find(ex => ex.id === item.exerciseId);
      return exercise ? { ...exercise, completedAt: parseISO(item.completionDate) } : null;
    })
    .filter((ex): ex is Exercise & { completedAt: Date } => ex !== null)
    .sort((a, b) => compareDesc(a.completedAt, b.completedAt));
    
  if (!isLoaded) {
    return (
      <Card>
        <CardHeader>
            <CardTitle>Your Activity</CardTitle>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (completedExercises.length === 0) {
    return (
      <Card>
        <CardHeader>
            <CardTitle>Your Activity</CardTitle>
            <CardDescription>Your completed exercises will appear here.</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-10">
          <p className="text-muted-foreground">No completed exercises yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Activity</CardTitle>
        <CardDescription>A complete history of your completed workouts.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {completedExercises.map((exercise) => (
            exercise && (
                 <div key={`${exercise.id}-${exercise.completedAt.toISOString()}`} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div>
                        <p className="font-semibold">{exercise.name}</p>
                        <p className="text-sm text-muted-foreground">{exercise.bodyPart}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {format(exercise.completedAt, "MMM d, yyyy")}
                    </p>
                </div>
            )
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
