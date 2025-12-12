
"use client";

import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAllSetHistory } from '@/hooks/use-all-set-history';
import { getExerciseById } from '@/lib/data';
import type { BodyPart } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { format, parseISO, startOfToday, endOfToday } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { useUser } from '@/firebase';

type ChartData = {
  date: string;
  Chest: number;
  Back: number;
  Legs: number;
  Arms: number;
  Core: number;
  Shoulders: number;
};

const bodyPartColors: Record<BodyPart, string> = {
  Chest: 'hsl(var(--chart-1))',
  Back: 'hsl(var(--chart-2))',
  Legs: 'hsl(var(--chart-3))',
  Arms: 'hsl(var(--chart-4))',
  Core: 'hsl(var(--chart-5))',
  Shoulders: 'hsl(var(--chart-6))',
};

export function BodyGroupVolumeChart() {
  const { user } = useUser();
  const { allSets, isLoaded } = useAllSetHistory(user?.uid);

  const data = useMemo(() => {
    const volumeByDateAndGroup: { [date: string]: Partial<Record<BodyPart, number>> } = {};

    const todayStart = startOfToday();
    const todayEnd = endOfToday();

    const todaysSets = allSets.filter(set => {
        const setDate = parseISO(set.date);
        return setDate >= todayStart && setDate <= todayEnd;
    });

    todaysSets.forEach(set => {
      const exercise = getExerciseById(set.exerciseId);
      if (exercise) {
        const date = format(parseISO(set.date), 'MMM dd');
        const volume = set.reps * set.weight;

        if (!volumeByDateAndGroup[date]) {
          volumeByDateAndGroup[date] = {};
        }
        
        volumeByDateAndGroup[date][exercise.bodyPart] = (volumeByDateAndGroup[date][exercise.bodyPart] || 0) + volume;
      }
    });

    return Object.entries(volumeByDateAndGroup).map(([date, volumes]) => ({
      date,
      Chest: volumes.Chest || 0,
      Back: volumes.Back || 0,
      Legs: volumes.Legs || 0,
      Arms: volumes.Arms || 0,
      Core: volumes.Core || 0,
      Shoulders: volumes.Shoulders || 0,
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  }, [allSets]);

  if (!isLoaded) {
    return (
      <Card>
        <CardContent className="h-96 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Over Time</CardTitle>
          <CardDescription>This chart shows your total workout volume (weight x reps) per muscle group.</CardDescription>
        </CardHeader>
        <CardContent className="h-80 flex items-center justify-center">
            <p className="text-muted-foreground">No workout data for today yet. Complete an exercise to see your progress!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
        <CardHeader>
          <CardTitle>Performance Over Time</CardTitle>
          <CardDescription>Total workout volume (weight x reps) per muscle group for today.</CardDescription>
        </CardHeader>
        <CardContent>
            <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis label={{ value: 'Volume (kg)', angle: -90, position: 'insideLeft' }} />
                <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Legend />
                <Bar dataKey="Chest" fill={bodyPartColors.Chest} name="Chest" stackId="a" />
                <Bar dataKey="Back" fill={bodyPartColors.Back} name="Back" stackId="a" />
                <Bar dataKey="Legs" fill={bodyPartColors.Legs} name="Legs" stackId="a" />
                <Bar dataKey="Arms" fill={bodyPartColors.Arms} name="Arms" stackId="a" />
                <Bar dataKey="Core" fill={bodyPartColors.Core} name="Core" stackId="a" />
                <Bar dataKey="Shoulders" fill={bodyPartColors.Shoulders} name="Shoulders" stackId="a" />
            </BarChart>
            </ResponsiveContainer>
        </CardContent>
    </Card>
  );
}
