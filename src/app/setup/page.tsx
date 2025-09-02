'use client';
import { SetupAlert, SetupWizard } from '@/components/clients';
import { Stack, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { FC } from 'react';
import { setupDatabase } from './actions';

const SetupPage: FC = () => {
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
};

export default SetupPage;
