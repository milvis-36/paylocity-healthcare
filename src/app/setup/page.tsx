'use client';
import { SetupAlert, SetupWizard } from '@/components/clients';
import { Stack, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { setupDatabase } from './actions';

export default function SetupPage() {
  const router = useRouter();

  return (
    <Stack sx={{ alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
      <Typography variant="h1">Setup Wizard</Typography>
      <SetupAlert />

      <SetupWizard
        action={setupDatabase}
        onSuccess={() => {
          router.push('/list');
        }}
      />
    </Stack>
  );
}
