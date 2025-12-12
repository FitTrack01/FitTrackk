
"use client";

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, RefreshCw } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type BreathingExerciseType = 'box' | '4-7-8' | 'equal';

const exercises = {
  box: {
    name: 'Box Breathing',
    description: 'A simple technique for relaxation.',
    pattern: [4, 4, 4, 4],
    phases: ["Breathe In", "Hold", "Breathe Out", "Hold"],
  },
  '4-7-8': {
    name: 'Long Exhale',
    description: 'A calming breath for sleep.',
    pattern: [4, 7, 8],
    phases: ["Breathe In", "Hold", "Breathe Out"],
  },
  equal: {
    name: 'Equal Breathing',
    description: 'A simple technique to improve focus.',
    pattern: [5, 5],
    phases: ["Breathe In", "Breathe Out"],
  },
};

export function BreathingExercise() {
  const [selectedExercise, setSelectedExercise] = useState<BreathingExerciseType>('box');
  const [isAnimating, setIsAnimating] = useState(false);
  const [phase, setPhase] = useState(0);
  const [timer, setTimer] = useState(exercises.box.pattern[0]);

  const currentExercise = useMemo(() => exercises[selectedExercise], [selectedExercise]);

  useEffect(() => {
    // Reset when the exercise type changes
    resetAnimation();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExercise]);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (isAnimating) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev > 1) {
            return prev - 1;
          } else {
            const nextPhase = (phase + 1) % currentExercise.pattern.length;
            setPhase(nextPhase);
            return currentExercise.pattern[nextPhase];
          }
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isAnimating, phase, currentExercise]);

  const toggleAnimation = () => {
    setIsAnimating(prev => !prev);
  };

  const resetAnimation = () => {
    setIsAnimating(false);
    setPhase(0);
    setTimer(currentExercise.pattern[0]);
  };
  
  const getDotStyle = (dotIndex: number) => {
    let baseStyle = "w-3 h-3 rounded-full transition-all duration-500";
    if (isAnimating && dotIndex === phase) {
      return `${baseStyle} bg-purple-300 scale-125`;
    }
    return `${baseStyle} bg-purple-500/50`;
  };
  
  const isExpanding = isAnimating && (currentExercise.phases[phase] === 'Breathe In' || currentExercise.phases[phase] === 'Hold');

  return (
    <Card className="bg-accent/10 border-accent/20 overflow-hidden">
      <CardHeader>
        <CardTitle>Breathing Exercises</CardTitle>
        <CardDescription>Calm your mind with a guided breathing session.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-6 text-center">
        <Tabs value={selectedExercise} onValueChange={(value) => setSelectedExercise(value as BreathingExerciseType)} className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-purple-200/50 dark:bg-purple-900/50 p-1 h-auto rounded-full">
                <TabsTrigger value="box" className="text-sm py-1.5 rounded-full data-[state=active]:bg-purple-200 dark:data-[state=active]:bg-purple-800 data-[state=active]:text-purple-800 dark:data-[state=active]:text-purple-100 data-[state=active]:shadow-md">Relax</TabsTrigger>
                <TabsTrigger value="equal" className="text-sm py-1.5 rounded-full data-[state=active]:bg-purple-200 dark:data-[state=active]:bg-purple-800 data-[state=active]:text-purple-800 dark:data-[state=active]:text-purple-100 data-[state=active]:shadow-md">Focus</TabsTrigger>
                <TabsTrigger value="4-7-8" className="text-sm py-1.5 rounded-full data-[state=active]:bg-purple-200 dark:data-[state=active]:bg-purple-800 data-[state=active]:text-purple-800 dark:data-[state=active]:text-purple-100 data-[state=active]:shadow-md">Sleep</TabsTrigger>
            </TabsList>
            <div className="pt-8 pb-4">
                <div 
                  className="relative w-48 h-48 rounded-full bg-background flex items-center justify-center transition-all duration-1000 ease-in-out mx-auto"
                  style={{ transform: `scale(${isAnimating ? 1 : 0.95})` }}
                >
                  <div 
                    className="absolute w-full h-full rounded-full bg-purple-400/20 transition-all duration-1000 ease-in-out"
                    style={{ 
                        transform: `scale(${isExpanding ? 1 : 0.5})`,
                        opacity: `${isExpanding ? 1 : 0}`
                    }}
                  ></div>

                  <div className="z-10 text-center">
                    <p className="text-2xl font-semibold text-purple-800 dark:text-purple-300">{currentExercise.phases[phase]}</p>
                    <p className="text-5xl font-bold">{timer}</p>
                  </div>
                </div>

                <div className="flex items-center justify-center space-x-3 pt-6">
                    {currentExercise.pattern.map((_, index) => (
                        <div key={index} className={getDotStyle(index)}></div>
                    ))}
                </div>

                <div className="flex items-center justify-center space-x-4 pt-8">
                  <Button onClick={toggleAnimation} size="lg" className="bg-purple-600 hover:bg-purple-700 text-white rounded-full w-24">
                    {isAnimating ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                    {isAnimating ? 'Pause' : 'Start'}
                  </Button>
                  <Button onClick={resetAnimation} variant="outline" size="lg" className="rounded-full w-24 border-purple-300 dark:border-purple-700">
                    <RefreshCw className="mr-2 h-5 w-5" />
                    Reset
                  </Button>
                </div>
                <div className='text-center pt-6'>
                    <p className='text-sm font-semibold'>{currentExercise.name} ({currentExercise.pattern.join('-')})</p>
                    <p className='text-xs text-muted-foreground'>{currentExercise.description}</p>
                </div>
            </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}
