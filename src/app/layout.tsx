import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Poppins } from 'next/font/google';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { DynamicChatbot } from '@/components/DynamicChatbot';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata = {
  title: 'FitTrack',
  description:
    'Your daily fitness companion to track exercises and stay motivated.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark">
      <head>
         <link rel="preload" href={poppins.style.fontFamily} as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className={cn(poppins.variable, 'font-body antialiased h-full bg-background')}>
        <FirebaseClientProvider>
          {children}
          <DynamicChatbot />
          <FirebaseErrorListener />
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
