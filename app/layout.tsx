import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Twiggy Genie', description: 'Order food in India by chat or voice. It keeps to your diet and allergies, and orders only when you say yes.' };
export const viewport: Viewport = { themeColor: '#ffffff', interactiveWidget: 'resizes-content' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
