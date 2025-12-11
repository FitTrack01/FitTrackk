
'use server';

/**
 * @fileOverview Generates a personalized workout plan using GenAI.
 * 
 * - getWorkoutPlan - A function that generates a workout plan based on user's BMI and goals.
 * - GetWorkoutPlanInput - The input type for the getWorkoutPlan function.
 * - WorkoutPlan - The output type for the getWorkoutPlan function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { exercises } from '@/lib/data';
import type { BodyPart } from '@/lib/types';
import { GenerateResponse } from 'genkit';

// Dynamically generate the exercise ID enum from the data file
const exerciseIds = exercises.map(ex => ex.id) as [string, ...string[]];
const ExerciseIdEnum = z.enum(exerciseIds);

const GetWorkoutPlanInputSchema = z.object({
  bmi: z.number().describe('The user\'s Body Mass Index.'),
  goal: z.enum(['lose_weight', 'build_muscle', 'improve_fitness'])
    .describe('The user\'s primary fitness goal.'),
});
export type GetWorkoutPlanInput = z.infer<typeof GetWorkoutPlanInputSchema>;

const WorkoutPlanSchema = z.object({
  summary: z.string().describe('A brief, encouraging summary of the recommended workout plan.'),
  days: z.array(z.object({
    day: z.string().describe('The day of the week for the workout (e.g., "Day 1 - Push", "Day 2 - Pull").'),
    exercises: z.array(z.object({
        id: ExerciseIdEnum.describe("The unique ID of the exercise."),
        name: z.string().describe("The name of the exercise."),
        bodyPart: z.string().describe("The body part the exercise targets."),
        sets: z.number().describe("The number of sets for the exercise."),
        reps: z.string().describe("The number of reps for the exercise."),
    })).describe('A list of exercises for this day.'),
  })).describe('A list of workout days.'),
});
export type WorkoutPlan = z.infer<typeof WorkoutPlanSchema>;

export async function getWorkoutPlan(input: GetWorkoutPlanInput): Promise<WorkoutPlan> {
  return getWorkoutPlanFlow(input);
}

// Pass the list of available exercises to the prompt
const exerciseListForPrompt = exercises.map(e => `- ${e.id} (Name: ${e.name}, Targets: ${e.bodyPart}, Sets: ${e.sets}, Reps: ${e.reps})`).join('\n');

const prompt = ai.definePrompt({
  name: 'getWorkoutPlanPrompt',
  input: { schema: GetWorkoutPlanInputSchema },
  output: { schema: WorkoutPlanSchema },
  prompt: `You are a certified personal trainer creating a 7-day workout plan for a user.

User Information:
- BMI: {{{bmi}}}
- Goal: {{{goal}}}

Your Task:
You MUST create a complete and balanced 7-day workout plan using ONLY the exercises from the list below. The final plan MUST have exactly 7 days.
Include 1-2 rest days where the 'exercises' array is empty.

Your instructions for each goal are:
- When the user's goal is 'lose_weight', focus on full-body workouts with a mix of compound exercises, alternating with rest or active recovery days.
- When the user's goal is 'build_muscle', create a split routine (e.g., Push/Pull/Legs/Rest/Upper/Lower/Rest).
- When the user's goal is 'improve_fitness', provide a balanced 7-day routine with a variety of exercises targeting different muscle groups, including at least one full-body day and rest days.

Select 4-5 exercises for each workout day. Ensure the exercise IDs you return are valid and exist in the provided list.
For each exercise in the plan, you MUST provide the correct 'id', 'name', 'bodyPart', 'sets', and 'reps' from the list.
The 'day' property for each workout day should be descriptive (e.g., "Day 1 - Push Day", "Day 2 - Pull Day", "Day 3 - Leg Day", "Day 4 - Rest").

Provide a brief, encouraging summary for the user about their new plan.

Available Exercises:
{{{exercises}}}
`,
});


const getWorkoutPlanFlow = ai.defineFlow(
  {
    name: 'getWorkoutPlanFlow',
    inputSchema: GetWorkoutPlanInputSchema,
    outputSchema: WorkoutPlanSchema,
  },
  async (input) => {
    let response: GenerateResponse<z.infer<typeof WorkoutPlanSchema>> | undefined;
    let attempts = 0;
    const maxAttempts = 5; // Increased attempts for more resilience
    let lastError: any = null;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        response = await prompt({ ...input, exercises: exerciseListForPrompt });
        
        // ==> VALIDATION: Check if the plan has 7 days. If not, it's a bad response.
        if (response?.output?.days?.length !== 7) {
            console.warn(`AI returned a plan with ${response?.output?.days?.length || 0} days. Retrying... (Attempt ${attempts})`);
            lastError = new Error('AI failed to generate a 7-day plan.');
            response = undefined; // Invalidate the response
            await new Promise(resolve => setTimeout(resolve, 500)); // Wait before retrying
            continue; // Force a retry
        }

        // If we get a valid 7-day response, clear last error and break
        lastError = null;
        break; 
      } catch (e: any) {
        lastError = e;
        // Check for common API key or permission errors first
        if (e.message?.includes('API key not valid') || e.message?.includes('permission-denied')) {
             throw new Error('The AI service is not configured correctly. Please check the API key.');
        }
        if ((e.message?.includes('503') || e.message?.includes('429')) && attempts < maxAttempts) {
          // Wait for a short duration before retrying for 503 or 429 errors
          await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
          continue;
        }
        // For other errors, or if max attempts are reached, we will exit the loop.
        break;
      }
    }

    if (lastError) {
        // If we've finished the loop and still have an error, throw a user-friendly message.
        if (lastError.message?.includes('429')) {
            throw new Error('The workout generator is experiencing high demand. Please try again in a minute.');
        }
        if (lastError.message?.includes('503')) {
            throw new Error('The workout generator is currently at capacity. Please try again in a few moments.');
        }
        // Re-throw other errors with the original message for better debugging.
        throw new Error(lastError.message || 'Failed to generate a workout plan due to an unexpected error. Please try again.');
    }
    
    if (!response || !response.output) {
      throw new Error("Failed to generate a workout plan. The AI returned an empty response.");
    }
    const output = response.output;
    
    // Validate that the returned exercise IDs are correct and add/reinforce data from the source of truth
    const validatedDays = output.days.map(day => {
        const validatedExercises = day.exercises.map(ex => {
            const originalExercise = exercises.find(e => e.id === ex.id);
            if (!originalExercise) {
                // The AI might hallucinate. It's better to filter this out than to fail.
                return null;
            }
            // Return a complete, validated exercise object from our data
            return { 
                id: originalExercise.id,
                name: originalExercise.name,
                bodyPart: originalExercise.bodyPart as BodyPart,
                sets: originalExercise.sets,
                reps: originalExercise.reps,
            };
        }).filter((ex): ex is {id: string; name: string; bodyPart: BodyPart; sets: number; reps: string} => ex !== null);

        return { ...day, exercises: validatedExercises };
    });

    return { ...output, days: validatedDays };
  }
);
