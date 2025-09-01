import { Stack, TextField } from '@mui/material';
import { FC } from 'react';
import { CONSTANTS } from '../../../constants';

export type Step3Props = {
  minimumEmployees: number;
  maximumEmployees: number;
  minimumDependents: number;
  maximumDependents: number;
};

export const Step3: FC<Step3Props> = (props) => {
  const {
    minimumEmployees,
    maximumEmployees,
    minimumDependents,
    maximumDependents,
  } = props;
  const { formNames } = CONSTANTS.setupWizard;

  return (
    <Stack direction="row" gap={2}>
      <TextField
        autoFocus
        label="Employees"
        name={formNames.employees}
        type="number"
        required
        sx={{ flex: 1 }}
        slotProps={{
          input: {
            inputProps: {
              min: minimumEmployees,
              max: maximumEmployees,
              step: 1,
            },
          },
        }}
      />
      <TextField
        label="Maximum Dependents"
        name={formNames.dependents}
        type="number"
        sx={{ flex: 1 }}
        slotProps={{
          input: {
            inputProps: {
              min: minimumDependents,
              max: maximumDependents,
              step: 1,
            },
          },
        }}
        defaultValue={5}
      />
    </Stack>
  );
};
