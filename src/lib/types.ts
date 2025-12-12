
export const bodyParts = ['Chest', 'Back', 'Legs', 'Arms', 'Core', 'Shoulders'] as const;
export type BodyPart = typeof bodyParts[number];

export type Exercise = {
  id: string;
  name: string;
  bodyPart: BodyPart;
  instructions: string[];
  image: string;
  videoUrl?: string;
  sets: number;
  reps: string;
};

export type WorkoutSet = {
  id: string;
  exerciseId: string;
  reps: number;
  weight: number;
  date: string;
};


export type UserExerciseCompletion = {
  id: string;
  exerciseId: string;
  isCompleted: boolean;
  completionDate: string; // ISO Date String
}
