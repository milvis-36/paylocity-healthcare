import { MainLayout } from '@/components/server';
import { PropsWithChildren } from 'react';

export default function RootLayout({ children }: PropsWithChildren) {
  return <MainLayout settingsRoute="/settings">{children}</MainLayout>;
}
