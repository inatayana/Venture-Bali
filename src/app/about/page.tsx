import type { Metadata } from 'next';
import { AboutContent } from './AboutContent';

export const metadata: Metadata = {
  title: 'Our Local Story & Impact | BaliWild',
  description:
    'BaliWild is a Bali-owned and operated adventure operator. Book direct and skip 20–30% foreign OTA commissions — fair wages, safety gear upkeep, and local community stewardship stay in Bali.',
  openGraph: {
    title: 'Our Local Story & Impact | BaliWild',
    description:
      'Bali-Owned & Operated. Built by Locals, Guided with Heart. No foreign OTA commission.',
    type: 'website',
  },
};

export default function AboutPage() {
  return <AboutContent />;
}
