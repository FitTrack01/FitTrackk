'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const TrackingHistory = dynamic(() => import('@/components/TrackingHistory').then(mod => mod.TrackingHistory), {
  ssr: false,
  loading: () => <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>,
});

export function DynamicTrackingHistory() {
    return <TrackingHistory />;
}
