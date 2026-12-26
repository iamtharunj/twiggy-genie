import type { Metadata, Viewport } from 'next';
import { Anek_Latin } from 'next/font/google';
import './globals.css';

// Hindi and Tamil use the fonts every phone and PC in India already has: the web versions would add 330 KB of mobile data.
const latin = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--latin' });

export const metadata: Metadata = { title: 'Twiggy Genie', description: 'Order food in India by chat or voice. It keeps to your diet and allergies, and orders only when you say yes.' };
export const viewport: Viewport = { themeColor: '#0b3b2c', interactiveWidget: 'resizes-content' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={latin.variable}><body>{children}</body></html>;
}
