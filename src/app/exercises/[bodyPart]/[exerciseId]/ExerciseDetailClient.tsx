"use client";

import Link from 'next/link';
import Image from 'next/image';
import type { Exercise } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, PlayCircle, Repeat, Target, Dumbbell } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { CompletionCheckbox } from '@/components/CompletionCheckbox';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const ReelsCarousel = dynamic(() => import('@/components/ReelsCarousel').then(mod => mod.ReelsCarousel), {
  ssr: false,
  loading: () => (
    <div className="space-y-4">
      <h3 className="text-2xl font-semibold">Visual Guides</h3>
      <div className="relative -mx-4 px-4">
        <div className="flex gap-4 overflow-x-auto pb-4">
          <Skeleton className="h-64 w-40 rounded-lg shrink-0" />
          <Skeleton className="h-64 w-40 rounded-lg shrink-0" />
          <Skeleton className="h-64 w-40 rounded-lg shrink-0" />
        </div>
      </div>
    </div>
  )
});


export function ExerciseDetailClient({ exercise }: { exercise: Exercise }) {
  const videoPlaceholder = placeholderImages.find(img => img.id === 'video-placeholder');
  
  const isInstagramReel = exercise.videoUrl && exercise.videoUrl.includes('instagram.com/reel/');
  const isDirectVideo = exercise.videoUrl && (exercise.videoUrl.endsWith('.mp4') || exercise.videoUrl.includes('imagekit.io'));
  
  let embedUrl: string | null = null;
  if (isInstagramReel) {
    embedUrl = exercise.videoUrl!.replace('/reel/', '/embed/');
  } else if (exercise.videoUrl && (exercise.videoUrl.startsWith('https://www.youtube.com/embed/') || exercise.videoUrl.startsWith('https://www.screenpal.com/player/'))) {
    // This will handle YouTube, ScreenPal, etc.
    embedUrl = exercise.videoUrl;
  }
  
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="p-4 flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-sm z-10 border-b">
        <Button asChild variant="outline" size="icon">
          <Link href={`/exercises/${exercise.bodyPart.toLowerCase()}`} aria-label={`Back to ${exercise.bodyPart} exercises`}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight truncate">{exercise.name}</h1>
      </header>

      <main className="flex-1">
        <div className="max-w-4xl mx-auto p-4 space-y-8">
          
          <section aria-labelledby="video-instruction">
            <h2 id="video-instruction" className="sr-only">Video Instruction</h2>
            <Card className="overflow-hidden shadow-lg">
              <CardContent className="p-0 aspect-video relative flex items-center justify-center bg-black">
                {isDirectVideo ? (
                  <video
                    src={exercise.videoUrl}
                    muted
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-contain"
                    title="Exercise Video"
                  />
                ) : embedUrl ? (
                   <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Exercise Video"
                  ></iframe>
                ) : (
                  <>
                    {videoPlaceholder && (
                      <Image 
                        src={videoPlaceholder.imageUrl} 
                        alt="Video placeholder"
                        fill
                        style={{objectFit: 'cover'}}
                        className="opacity-50"
                        data-ai-hint={videoPlaceholder.imageHint}
                      />
                    )}
                    <PlayCircle className="h-20 w-20 text-white/70 absolute" />
                    <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-md">
                        <p>Video instructions coming soon</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <Button asChild size="lg" className="w-full">
              <Link href={`/workout/${exercise.id}`}>
                <Dumbbell className="mr-2 h-5 w-5" />
                Beat Ghost PR
              </Link>
            </Button>
            <CompletionCheckbox exerciseId={exercise.id} exerciseName={exercise.name} />
          </section>
          
          <section aria-labelledby="sets-and-reps">
            <h2 id="sets-and-reps" className="sr-only">Sets and Reps</h2>
            <div className="grid grid-cols-2 gap-4 text-center">
              <Card className="p-4 shadow-sm">
                <CardContent className="p-0 flex flex-col gap-2 items-center justify-center">
                  <Repeat className="h-7 w-7 text-primary" />
                  <p className="text-3xl font-bold">{exercise.sets}</p>
                  <p className="text-muted-foreground font-semibold">Sets</p>
                </CardContent>
              </Card>
               <Card className="p-4 shadow-sm">
                <CardContent className="p-0 flex flex-col gap-2 items-center justify-center">
                  <Target className="h-7 w-7 text-accent" />
                  <p className="text-3xl font-bold">{exercise.reps}</p>
                  <p className="text-muted-foreground font-semibold">Reps</p>
                </CardContent>
              </Card>
            </div>
          </section>
          
          {exercise.instagramReelUrl && (
            <section aria-labelledby="visual-guides">
              <ReelsCarousel reelUrls={[exercise.instagramReelUrl]} />
            </section>
          )}

          <Separator />
          
          <section aria-labelledby="step-by-step-instructions">
            <h2 id="step-by-step-instructions" className="text-2xl font-semibold mb-4">Instructions</h2>
            <ul className="space-y-3">
              {exercise.instructions.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <p className="text-lg text-foreground/90 mt-px">{step}</p>
                </li>
              ))}
            </ul>
          </section>

        </div>
      </main>
    </div>
  );
}
