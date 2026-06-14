import type { Metadata } from 'next';
import { Major_Mono_Display, Chivo, Chivo_Mono } from 'next/font/google';
import './globals.css';

const display = Major_Mono_Display({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Chivo({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = Chivo_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cipher - a deduction race judged by an on-chain AI Cryptographer',
  description:
    'Pose a riddle with a public clue and a sealed answer. Solvers race to crack it. An on-chain AI Cryptographer rules every guess HIT, WARM, or COLD under validator consensus on GenLayer Bradbury Testnet.',
  openGraph: {
    title: 'Cipher',
    description:
      'A deduction race. Sealed answers, public clues, and an on-chain AI Cryptographer that rules every guess under consensus. First true HIT cracks the riddle.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cipher',
    description:
      'Sealed answers, public clues, and an on-chain AI Cryptographer ruling every guess under consensus.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
