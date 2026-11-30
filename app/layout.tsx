import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Resume Tailor: a CV matched to every job',
  description: 'Paste a job description and get a one-page, ATS-friendly CV tailored to it. 70 to 100 tailored CVs a month for Rs 499.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
