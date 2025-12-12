
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getWorkoutPlan } from '@/ai/flows/get-workout-plan';
import { useWorkoutPlan } from '@/hooks/use-workout-plan';
import { useExerciseLog } from '@/hooks/use-exercise-log';
import { Loader2, ArrowRight, SkipForward, CheckCircle2, PartyPopper, SkipBack } from 'lucide-react';
import Link from 'next/link';
import { addDays, parseISO } from 'date-fns';
import { useUser } from '@/firebase';

const formSchema = z.object({
  height: z.coerce.number().positive('Height must be a positive number.'),
  weight: z.coerce.number().positive('Weight must be a positive number.'),
  unit: z.enum(['metric', 'imperial']),
  goal: z.enum(['lose_weight', 'build_muscle', 'improve_fitness']),
});

type FormValues = z.infer<typeof formSchema>;

export function WorkoutPlanForm() {
  const { user } = useUser();
  const {
    activePlan,
    isLoaded,
    savePlan,
    clearPlan,
    currentDayIndex,
    startDate,
    advanceDay,
    regressDay,
  } = useWorkoutPlan(user?.uid);
  
  const { isCompleted, isLoaded: isLogLoaded } = useExerciseLog(user?.uid);

  const [bmi, setBmi] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      height: '' as any,
      weight: '' as any,
      unit: 'metric',
      goal: 'improve_fitness',
    },
  });

  const unit = form.watch('unit');

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setError(null);

    let calculatedBmi;
    if (values.unit === 'metric') {
      calculatedBmi = values.weight / (values.height / 100) ** 2;
    } else {
      calculatedBmi = (values.weight / values.height ** 2) * 703;
    }

    if (!calculatedBmi || !isFinite(calculatedBmi) || calculatedBmi <= 0) {
        setError("Please enter valid height and weight to calculate your BMI.");
        setIsLoading(false);
        return;
    }

    setBmi(calculatedBmi);
    
    try {
      const plan = await getWorkoutPlan({
        bmi: calculatedBmi,
        goal: values.goal,
      });
      savePlan(plan);
    } catch (e: any) {
      console.error(e);
      let errorMessage = 'An unknown error occurred while generating the plan. Please try again.';
       if (e.message?.includes('429') || e.message?.includes('503')) {
        errorMessage = 'The workout generator is experiencing high demand or is temporarily unavailable. Please try again in a minute.';
      } else if (e.message) {
        errorMessage = e.message;
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  const handleStopPlan = () => {
    clearPlan();
  };

  if (!isLoaded || !isLogLoaded) {
    return (
      <Card>
        <CardContent className="p-6 h-96 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (activePlan && startDate) {
    const planStartDate = parseISO(startDate);
    const viewingDate = addDays(planStartDate, currentDayIndex);

    const workoutDayIndex = currentDayIndex % activePlan.days.length;
    const currentDayWorkout = activePlan.days[workoutDayIndex];
    const allExercisesCompleted = currentDayWorkout.exercises.every(ex => isCompleted(ex.id, viewingDate));

    const actualDayNumber = currentDayIndex + 1;
    const isWeekCompleted = actualDayNumber > 0 && actualDayNumber % 7 === 0 && allExercisesCompleted;
    const isMonthCompleted = actualDayNumber > 0 && actualDayNumber % 30 === 0 && allExercisesCompleted;

    const dayTitle = currentDayWorkout.day.replace(/Day\s\d+\s*-\s*/, '');

    return (
       <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Your Active Workout Plan</CardTitle>
          <CardDescription>{activePlan.summary}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isMonthCompleted ? (
              <div className="p-4 bg-green-100 dark:bg-green-900/50 border border-green-300 dark:border-green-700 rounded-lg flex items-center gap-4">
                <PartyPopper className="h-8 w-8 text-green-600 dark:text-green-400" />
                <div>
                  <h4 className="font-bold text-green-800 dark:text-green-200">1 Month Completed!</h4>
                  <p className="text-sm text-green-700 dark:text-green-300">Incredible job! You've finished a full month.</p>
                </div>
              </div>
          ) : isWeekCompleted ? (
              <div className="p-4 bg-green-100 dark:bg-green-900/50 border border-green-300 dark:border-green-700 rounded-lg flex items-center gap-4">
                <PartyPopper className="h-8 w-8 text-green-600 dark:text-green-400" />
                <div>
                  <h4 className="font-bold text-green-800 dark:text-green-200">1 Week Completed!</h4>
                  <p className="text-sm text-green-700 dark:text-green-300">Fantastic work! Keep up the momentum.</p>
                </div>
              </div>
          ) : allExercisesCompleted && currentDayWorkout.exercises.length > 0 && (
            <div className="p-4 bg-green-100 dark:bg-green-900/50 border border-green-300 dark:border-green-700 rounded-lg flex items-center gap-4">
              <PartyPopper className="h-8 w-8 text-green-600 dark:text-green-400" />
              <div>
                <h4 className="font-bold text-green-800 dark:text-green-200">Workout Complete!</h4>
                <p className="text-sm text-green-700 dark:text-green-300">Today's workout is complete!</p>
              </div>
            </div>
          )}
          <div>
            <h3 className="font-bold text-xl mb-4">
              Day {actualDayNumber}: {dayTitle}
            </h3>
            <ul className="space-y-3">
              {currentDayWorkout.exercises.length > 0 ? (
                currentDayWorkout.exercises.map((ex) => (
                  <li key={ex.id}>
                    <Link href={`/exercises/${ex.bodyPart.toLowerCase()}/${ex.id}`} className="group flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                      <div className="flex-1 flex items-center gap-4">
                          {isCompleted(ex.id, viewingDate) ? 
                            <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0" /> :
                            <div className="h-6 w-6 border-2 border-muted-foreground rounded-full shrink-0 group-hover:border-primary" />
                          }
                          <div>
                            <p className="font-semibold text-lg">{ex.name}</p>
                            <p className="text-sm text-muted-foreground">{ex.sets} sets of {ex.reps} reps</p>
                          </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">Today is a rest day. Enjoy!</li>
              )}
            </ul>
          </div>
          <div className="border-t pt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button onClick={handleStopPlan} variant="destructive" className="w-full sm:col-span-3">
               Stop Workout Plan
             </Button>
            <Button onClick={regressDay} variant="outline" className="w-full" disabled={currentDayIndex <= 0}>
                <SkipBack className="mr-2 h-4 w-4" />
                Previous Day
            </Button>
            <Button onClick={advanceDay} variant="secondary" className="w-full col-span-2">
                Next Day
                <SkipForward className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }


  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Your Information</CardTitle>
          <CardDescription>Tell us about yourself to generate a personalized workout plan.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
               <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Units</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex space-x-4"
                      >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="metric" />
                          </FormControl>
                          <FormLabel className="font-normal">Metric (cm/kg)</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="imperial" />
                          </FormControl>
                          <FormLabel className="font-normal">Imperial (in/lbs)</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Height ({unit === 'metric' ? 'cm' : 'in'})</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" placeholder="e.g., 180" {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight ({unit === 'metric' ? 'kg' : 'lbs'})</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" placeholder="e.g., 75" {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

               <FormField
                control={form.control}
                name="goal"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>What is your primary fitness goal?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-2"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="lose_weight" />
                          </FormControl>
                          <FormLabel className="font-normal">Lose Weight</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="build_muscle" />
                          </FormControl>
                          <FormLabel className="font-normal">Build Muscle</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="improve_fitness" />
                          </FormControl>
                          <FormLabel className="font-normal">Improve General Fitness</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Plan...
                  </>
                ) : (
                  'Generate Workout Plan'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Generation Failed</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
