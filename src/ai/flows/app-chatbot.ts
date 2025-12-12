
'use server';

/**
 * @fileOverview A chatbot that can answer questions about the FitTrack app.
 *
 * - chatWithBot - A function that takes a user's question and returns a response.
 * - ChatWithBotInput - The input type for the chatWithBot function.
 * - ChatWithBotOutput - The return type for the chatWithBot function.
 */

import { ai } from '@/ai/genkit';
import { exercises } from '@/lib/data';
import { z } from 'zod';

const ChatWithBotInputSchema = z.object({
  question: z.string().describe('The user\'s question about the FitTrack app.'),
});
export type ChatWithBotInput = z.infer<typeof ChatWithBotInputSchema>;

const ChatWithBotOutputSchema = z.object({
  answer: z.string().describe('The chatbot\'s answer to the user\'s question.'),
});
export type ChatWithBotOutput = z.infer<typeof ChatWithBotOutputSchema>;

export async function chatWithBot(input: ChatWithBotInput): Promise<ChatWithBotOutput> {
  return chatWithBotFlow(input);
}

const exerciseListForPrompt = exercises.map(e => `- ${e.name} (Targets: ${e.bodyPart})`).join('\n');

const prompt = ai.definePrompt({
  name: 'appChatbotPrompt',
  input: { schema: ChatWithBotInputSchema },
  output: { schema: ChatWithBotOutputSchema },
  prompt: `You are a friendly and helpful chatbot for the FitTrack fitness application.
Your goal is to answer user questions about the app's features and the exercises available.
Be concise and encouraging in your responses.

Here is what the FitTrack app has to offer:
- **Workout Plan**: Generates a personalized 7-day workout plan based on the user's BMI and fitness goals (lose weight, build muscle, or improve fitness). The plan includes specific exercises, sets, and reps.
- **Progress Tracking**: Allows users to see their workout history, including which exercises they've completed and when. It also shows performance over time with a chart for total workout volume.
- **Manual Workout**: Users can browse exercises by muscle group (Chest, Back, Legs, Arms, Core, Shoulders) and view detailed instructions and videos for each.
- **Daily Wellness**: Helps users track daily habits like water intake (Hydration Tracker) and mindfulness moments.
- **Login/Sign Up**: Users can create an account to save their progress and data.

Here is a list of all the exercises available in the app:
{{{exercises}}}

Now, please answer the following user question.

User Question: {{{question}}}
`,
});

const chatWithBotFlow = ai.defineFlow(
  {
    name: 'chatWithBotFlow',
    inputSchema: ChatWithBotInputSchema,
    outputSchema: ChatWithBotOutputSchema,
  },
  async (input) => {
    let retries = 3;
    let lastError: any = null;

    while (retries > 0) {
      try {
        const { output } = await prompt({ ...input, exercises: exerciseListForPrompt });

        if (output) {
          return output;
        }

        throw new Error("I'm sorry, I couldn't come up with a response. Please try rephrasing your question.");
      
      } catch (e: any) {
        lastError = e;
        // Check for rate limit or server overload errors
        if (e.message?.includes('429') || e.message?.includes('503')) {
          console.log(`Retrying due to ${e.message.includes('429') ? 'rate limit' : 'server overload'}. Retries left: ${retries - 1}`);
          // Wait for a short period before retrying (exponential backoff could be added here)
          await new Promise(resolve => setTimeout(resolve, 1500 * (4 - retries)));
          retries--;
        } else {
          // For other errors, fail immediately
          throw e;
        }
      }
    }
    
    // If all retries fail, throw a user-friendly error.
    if (lastError) {
      if (lastError.message?.includes('429')) {
          throw new Error('You have exceeded the current quota for the chatbot. Please wait a moment and try again.');
      }
      if (lastError.message?.includes('503')) {
          throw new Error('The chatbot is currently at capacity. Please try again in a few moments.');
      }
      throw lastError; // Re-throw the last error if it's not a 429 or 503
    }

    throw new Error("I'm sorry, but I'm having trouble connecting right now after multiple attempts. Please try again later.");
  }
);
