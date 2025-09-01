import { InputAdornment, Stack, TextField } from '@mui/material';
import { FC } from 'react';
import { CONSTANTS } from '../../../constants';

export type Step2Props = {
  defaultEmployeeBenefitsCost: number;
  defaultDependentBenefitsCost: number;
  defaultDiscountPercentage: number;
};

export const Step2: FC<Step2Props> = (props) => {
  const {
    defaultEmployeeBenefitsCost,
    defaultDependentBenefitsCost,
    defaultDiscountPercentage,
  } = props;
  const { formNames } = CONSTANTS.setupWizard;

  return (
    <Stack direction="column" gap={2} width="100%">
      <Stack direction="row" gap={2}>
        <TextField
          autoFocus
          label="Employee Cost"
          name={formNames.employeeBenefitsCost}
          type="number"
          required
          sx={{ flex: 1 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">$</InputAdornment>
              ),
              inputProps: {
                min: 0,
                step: 1,
                required: true,
              },
            },
          }}
          defaultValue={defaultEmployeeBenefitsCost}
        />
        <TextField
          label="Dependent Cost"
          name={formNames.dependentBenefitsCost}
          type="number"
          required
          sx={{ flex: 1 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">$</InputAdornment>
              ),
              inputProps: {
                min: 0,
                step: 1,
                required: true,
              },
            },
          }}
          defaultValue={defaultDependentBenefitsCost}
        />
      </Stack>

      <TextField
        label="Default Discount Percentage"
        name={formNames.defaultDiscountPercentage}
        type="number"
        required
        sx={{ width: '50%' }}
        slotProps={{
          input: {
            endAdornment: <InputAdornment position="end">%</InputAdornment>,
            inputProps: {
              min: 0,
              max: 100,
              step: 0.1,
              required: true,
            },
          },
        }}
        defaultValue={defaultDiscountPercentage}
        helperText="Default discount percentage for employees (e.g., 10% for names starting with 'A')"
      />
    </Stack>
  );
};
