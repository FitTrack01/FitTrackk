
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Play, Timer, Loader2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface DailyHabitCardProps {
  habitId: string;
  title: string;
  description: string;
  icon: LucideIcon;
  isCompleted: boolean;
  isLoaded: boolean;
  toggle: () => void;
  showCheckbox?: boolean;
}

const FIVE_MINUTES = 5 * 60;

export function DailyHabitCard({ habitId, title, description, icon: Icon, isCompleted, isLoaded, toggle, showCheckbox = true }: DailyHabitCardProps) {
  const { toast } = useToast();
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(FIVE_MINUTES);

  useEffect(() => {
    let timerId: NodeJS.Timeout | undefined;

    if (isTimerRunning && secondsLeft > 0) {
      timerId = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      setIsTimerRunning(false);
      if (!isCompleted) {
        toggle(); // Mark as complete
        toast({
          title: "Movement Break Complete!",
          description: "Great job taking a break to move your body.",
        });
      }
      setSecondsLeft(FIVE_MINUTES); // Reset for next time
    }

    return () => clearInterval(timerId);
  }, [isTimerRunning, secondsLeft, toggle, isCompleted, toast]);

  const handleStartTimer = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click from toggling completion
    if (!isTimerRunning) {
        setIsTimerRunning(true);
    }
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  const handleCardClick = () => {
    // Only toggle completion if it's a simple checkbox card
    if (habitId !== "movement_break") {
        toggle();
    }
  };
  
  if (!isLoaded) {
    return (
        <Card className="h-24 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </Card>
    );
  }

  return (
    <Card
      onClick={handleCardClick}
      className={`transition-all duration-300 ${isCompleted ? "bg-primary/10 border-primary/50" : "bg-card"} ${habitId === "movement_break" ? "" : "cursor-pointer"}`}
    >
      <CardContent className="p-4 flex items-center gap-4">
        <div className="flex-shrink-0">
          {isCompleted ? (
            <CheckCircle2 className="h-8 w-8 text-primary" />
          ) : (
            <Icon className="h-8 w-8 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1">
          <p className="text-lg font-semibold">
            {title}
          </p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        
        {habitId === "movement_break" ? (
          <div className="flex items-center gap-2">
            {isTimerRunning ? (
                 <div className="flex items-center gap-2 text-primary font-semibold">
                    <Timer className="h-5 w-5" />
                    <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
                 </div>
            ) : !isCompleted && (
                 <Button onClick={handleStartTimer} size="sm" variant="secondary">
                    <Play className="mr-2 h-4 w-4" />
                    Start
                </Button>
            )}
            <Checkbox
                checked={isCompleted}
                aria-label={`Mark ${title} as complete`}
                className="h-6 w-6"
                onClick={(e) => {
                    e.stopPropagation();
                    if(isTimerRunning) setIsTimerRunning(false);
                    setSecondsLeft(FIVE_MINUTES);
                    toggle();
                }}
            />
          </div>
        ) : showCheckbox && (
            <Checkbox
                checked={isCompleted}
                aria-label={`Mark ${title} as complete`}
                className="h-6 w-6"
            />
        )}

      </CardContent>
    </Card>
  );
}
