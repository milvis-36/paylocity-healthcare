import { InputAdornment, Stack, TextField } from '@mui/material';
import { FC } from 'react';
import { CONSTANTS } from '../../../constants';

export type Step1Props = {
  defaultPaycheckValue: number;
  defaultPaychecksAmountPerYear: number;
};

export const Step1: FC<Step1Props> = (props) => {
  const { defaultPaycheckValue, defaultPaychecksAmountPerYear } = props;
  const { formNames } = CONSTANTS.setupWizard;

  return (
    <Stack direction="row" gap={2}>
      <TextField
        label="Paycheck"
        name={formNames.paycheckValue}
        type="number"
        autoFocus
        required
        sx={{ flex: 1 }}
        slotProps={{
          input: {
            startAdornment: <InputAdornment position="start">$</InputAdornment>,
            inputProps: {
              min: 0,
              step: 1,
              required: true,
            },
          },
        }}
        defaultValue={defaultPaycheckValue}
      />
      <TextField
        label="Paychecks Per Year"
        name={formNames.paychecksAmountPerYear}
        type="number"
        sx={{ flex: 1 }}
        slotProps={{
          input: {
            inputProps: {
              min: 0,
              step: 1,
              required: true,
            },
          },
        }}
        defaultValue={defaultPaychecksAmountPerYear}
      />
    </Stack>
  );
};
