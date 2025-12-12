
"use client";

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Exercise } from '@/lib/types';
import { useSetHistory } from '@/hooks/use-set-history';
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Loader2, Trophy } from 'lucide-react';
import { SetHistory } from './SetHistory';
import { Separator } from '@/components/ui/separator';
import { useUser } from '@/firebase';

const formSchema = z.object({
  reps: z.coerce.number().min(1, 'Reps must be at least 1.'),
  weight: z.coerce.number().min(0, 'Weight cannot be negative.'),
});

type FormValues = z.infer<typeof formSchema>;

export function ActiveWorkoutClient({ exercise }: { exercise: Exercise }) {
  const { user } = useUser();
  const { isLoaded, sets, addSet, bestSet } = useSetHistory(user?.uid, exercise.id);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reps: '' as any,
      weight: '' as any,
    },
  });

  async function onSubmit(values: FormValues) {
    if (!user) return;
    setIsLoading(true);
    addSet({
      exerciseId: exercise.id,
      reps: values.reps,
      weight: values.weight,
    });
    form.reset();
    setIsLoading(false);
  }

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="p-4 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-sm z-10 border-b">
        <Button asChild variant="outline" size="icon">
          <Link href={`/exercises/${exercise.bodyPart.toLowerCase()}/${exercise.id}`} aria-label={`Back to ${exercise.name}`}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight truncate">{exercise.name}</h1>
      </header>

      <main className="flex-1 max-w-2xl mx-auto p-4 w-full space-y-8">
        <section aria-labelledby="ghost-pr-competition">
            <Card className="bg-primary/10 border-primary/20">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                        <Trophy className="w-6 h-6" />
                        Ghost PR to Beat
                    </CardTitle>
                    <CardDescription>This is your personal best for this exercise. Try to beat it!</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoaded ? (
                        bestSet ? (
                            <div className="text-center">
                                <p className="text-4xl font-bold">{bestSet.weight}<span className="text-lg font-medium text-muted-foreground">kg</span> x {bestSet.reps}<span className="text-lg font-medium text-muted-foreground">reps</span></p>
                            </div>
                        ) : (
                            <p className="text-center text-muted-foreground">No personal record set yet. Go for it!</p>
                        )
                    ) : (
                        <div className="flex justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    )}
                </CardContent>
            </Card>
        </section>

        <section aria-labelledby="log-set-form">
          <Card>
            <CardHeader>
                <CardTitle>Log New Set</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="weight"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Weight (kg)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g., 60" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="reps"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reps</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g., 8" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" disabled={isLoading || !user} className="w-full">
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Logging...
                      </>
                    ) : (
                      'Log Set'
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </section>
        
        <Separator />
        
        <section aria-labelledby="set-history">
            <SetHistory sets={sets} isLoaded={isLoaded} />
        </section>
      </main>
    </div>
  );
}
