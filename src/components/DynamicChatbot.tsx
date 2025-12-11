'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const Chatbot = dynamic(() => import('@/components/Chatbot').then(mod => mod.Chatbot), {
  ssr: false,
  loading: () => (
    <div className="fixed bottom-4 right-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary shadow-2xl">
      <Loader2 className="h-8 w-8 animate-spin text-primary-foreground" />
    </div>
  ),
});

export function DynamicChatbot() {
    return <Chatbot />;
}
