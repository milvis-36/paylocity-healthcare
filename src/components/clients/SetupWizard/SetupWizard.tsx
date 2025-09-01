import {
  Alert,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material';
import { FC, useActionState, useCallback, useEffect, useState } from 'react';
import { CONSTANTS } from '../../../constants';
import { Step1 } from './Step1';
import { Step2 } from './Step2';
import { Step3 } from './Step3';
import { SetupWizardState, StepAction, StepDef } from './types';

const { setupWizard } = CONSTANTS;

const steps: StepDef[] = [
  {
    label: 'Paycheck',
    description:
      'Enter the paycheck value and the number of paychecks per year.',
    component: (
      <Step1
        defaultPaycheckValue={setupWizard.paycheckValue}
        defaultPaychecksAmountPerYear={setupWizard.paychecksAmountPerYear}
      />
    ),
    actions: ['Next'],
  },
  {
    label: 'Benefits',
    description: 'Enter the employee and dependent benefits costs.',
    component: (
      <Step2
        defaultEmployeeBenefitsCost={setupWizard.employeeBenefitsCost}
        defaultDependentBenefitsCost={setupWizard.dependentBenefitsCost}
        defaultDiscountPercentage={setupWizard.defaultDiscountPercentage}
      />
    ),
    actions: ['Previous', 'Next'],
  },
  {
    label: 'Employees',
    description: 'Enter the number of employees to seed the database with.',
    component: (
      <Step3
        minimumEmployees={setupWizard.minimumEmployees}
        maximumEmployees={setupWizard.maximumEmployees}
        minimumDependents={setupWizard.minimumDependents}
        maximumDependents={setupWizard.maximumDependents}
      />
    ),
    actions: ['Previous', 'Submit'],
  },
];

export type SetupWizardProps = {
  onSuccess: () => void;
  action: (
    prev: SetupWizardState,
    formData: FormData,
  ) => Promise<SetupWizardState>;
};

export const SetupWizard: FC<SetupWizardProps> = (props) => {
  const { action, onSuccess } = props;

  const [step, setStep] = useState(0);
  const [state, formActions, isPending] = useActionState(action, {});

  useEffect(() => {
    if (state?.ok) {
      onSuccess();
    }
  }, [state?.ok, onSuccess]);

  const { actions } = steps[step];
  const primaryAction = actions[actions.length - 1];

  const handleStepAction = useCallback((action: StepAction) => {
    switch (action) {
      case 'Next':
        setStep((prev) => prev + 1);
        break;
      case 'Previous':
        setStep((prev) => prev - 1);
        break;
      case 'Submit':
        break;
    }
  }, []);

  useEffect(() => {
    const handleEnter = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleStepAction(primaryAction);
      }
    };
    window.addEventListener('keydown', handleEnter);

    return () => window.removeEventListener('keydown', handleEnter);
  }, [handleStepAction, primaryAction]);

  if (state?.ok) {
    return (
      <Stack>
        <Alert severity="success">Success!</Alert>
        <CircularProgress size={24} />
      </Stack>
    );
  }

  return (
    <Stack
      sx={{
        width: '100%',
        maxWidth: 600,
        height: '100%',
        gap: 2,
        alignItems: 'center',
      }}
    >
      <Paper
        sx={{
          width: '100%',
          p: 2,
          borderRadius: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          height: '100%',
          maxHeight: 400,
          minHeight: 250,
        }}
        component="form"
        action={formActions}
      >
        <Stepper
          sx={{ width: '100%' }}
          activeStep={step}
          orientation="horizontal"
        >
          {steps.map((step, index) => (
            <Step key={index}>
              <StepLabel>{step.label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Alert severity="info">
          <Typography variant="body2">{steps[step].description}</Typography>
        </Alert>

        <Stack flex={1} width="100%" alignItems="center">
          {steps.map((stepDef, index) => (
            <Stack
              key={index}
              sx={{
                width: '100%',
                display: index === step ? 'flex' : 'none',
                '& .MuiStack-root': {
                  flex: 1,
                },
              }}
            >
              {stepDef.component}
            </Stack>
          ))}
        </Stack>

        {state?.errors && (
          <Alert severity="error">
            {Object.values(state.errors).join(', ')}
          </Alert>
        )}

        <Stack
          direction="row"
          gap={2}
          sx={{
            m: 2,
          }}
        >
          <Stack direction="row" gap={2}>
            {actions.map((action, index) => (
              <Button
                type={action === 'Submit' ? 'submit' : 'button'}
                variant={index === actions.length - 1 ? 'contained' : 'text'}
                key={index}
                onClick={() => handleStepAction(action)}
                disabled={isPending}
              >
                {action}
              </Button>
            ))}
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
};
