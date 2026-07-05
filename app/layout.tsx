import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Blue-Green Re-Embed Simulator',
  description: 'Zero-downtime re-embedding with real vector indices, dual-write, validation, and atomic promotion.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
