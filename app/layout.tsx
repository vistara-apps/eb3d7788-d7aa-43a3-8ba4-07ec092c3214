import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'KnowYourRights Card',
  description: 'Your pocket guide to rights during police interactions.',
  keywords: 'civil rights, police interactions, legal guidance, know your rights',
  authors: [{ name: 'KnowYourRights Team' }],
  openGraph: {
    title: 'KnowYourRights Card',
    description: 'Your pocket guide to rights during police interactions.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
