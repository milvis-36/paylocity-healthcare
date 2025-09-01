import { ErrorBoundary } from '@/components/clients';
import { ServerInitializer } from '@/components/server';
import { QueryProvider } from '@/providers/QueryProvider';
import { InitColorSchemeScript } from '@mui/material';
import type { Metadata, Viewport } from 'next';
import { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Paylocity Benefits Calculator',
  description: 'Paylocity Benefits Calculator - calculate your benefits cost',
  icons: {
    icon: '/favicon-32x32.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  console.log(
    '===============================================================',
  );

  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <InitColorSchemeScript attribute="class" />
      </head>
      <body>
        <ServerInitializer>
          <QueryProvider>
            <ErrorBoundary>{children}</ErrorBoundary>
          </QueryProvider>
        </ServerInitializer>
      </body>
    </html>
  );
}
