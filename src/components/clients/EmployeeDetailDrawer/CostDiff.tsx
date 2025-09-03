import { Typography } from '@mui/material';

import { formatCurrency } from '@/utils';
import { Stack } from '@mui/material';
import { FC } from 'react';

interface CostDiffProps {
  value: number;
  diff: number;
  label: string;
}

export const CostDiff: FC<CostDiffProps> = ({ value, diff, label }) => {
  return (
    <Stack
      sx={{
        textAlign: 'center',
        p: 1,
        height: '100%',
        justifyContent: 'space-between',
      }}
    >
      <Typography variant="h6" color="success.main" gutterBottom>
        {formatCurrency(value)}
      </Typography>
      {Boolean(diff) && (
        <Typography
          variant="caption"
          color={diff > 0 ? 'error.main' : 'success.main'}
        >
          {diff > 0 ? '+' : ''}&nbsp;
          {formatCurrency(diff)}
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Stack>
  );
};
