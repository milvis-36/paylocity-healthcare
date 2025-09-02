'use client';

import {
  DependentCreateInput,
  EmployeeCreateInput,
  EmployeeCreateSchema,
} from '@/domain/schemas/employeeSchemas';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowBack as ArrowBackIcon,
  Clear as CrossIcon,
  Group as GroupIcon,
  PersonAdd as PersonAddIcon,
  Person as PersonIcon,
  Save as SaveIcon,
  Work as WorkIcon,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Paper,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

const steps = [
  {
    label: 'Personal Information',
    icon: <PersonIcon />,
  },
  {
    label: 'Employment Details',
    icon: <WorkIcon />,
  },
  {
    label: 'Dependents',
    icon: <GroupIcon />,
  },
];

export const CreateEmployeeWizard = () => {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [defaultsLoaded, setDefaultsLoaded] = useState(false);
  const [dependents, setDependents] = useState<DependentCreateInput[]>([]);
  const [newDependent, setNewDependent] = useState<DependentCreateInput>({
    firstName: '',
    lastName: '',
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    trigger,
    getValues,
    setValue,
  } = useForm<EmployeeCreateInput>({
    resolver: zodResolver(EmployeeCreateSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      payRate: 0,
      paychecksPerYear: 26,
      dependents: [],
    },
  });

  // Load default values on component mount
  useEffect(() => {
    const loadDefaults = async () => {
      try {
        const response = await fetch('/api/employees/defaults');
        if (response.ok) {
          const defaults = await response.json();
          setValue('payRate', defaults.payRate);
          setValue('paychecksPerYear', defaults.paychecksPerYear);
        }
      } catch (error) {
        console.error('Failed to load default values:', error);
      } finally {
        setDefaultsLoaded(true);
      }
    };

    loadDefaults();
  }, [setValue]);

  const addDependent = () => {
    if (newDependent.firstName.trim() && newDependent.lastName.trim()) {
      setDependents([...dependents, { ...newDependent }]);
      setNewDependent({
        firstName: '',
        lastName: '',
      });
    }
  };

  const removeDependent = (index: number) => {
    setDependents(dependents.filter((_, i) => i !== index));
  };

  const validateStep = async (step: number): Promise<boolean> => {
    const fieldsToValidate: (keyof EmployeeCreateInput)[] = [];

    if (step === 0) {
      fieldsToValidate.push('firstName', 'lastName', 'email');
    } else if (step === 1) {
      fieldsToValidate.push('payRate', 'paychecksPerYear');
    }

    const result = await trigger(fieldsToValidate);
    return result;
  };

  const handleNext = async () => {
    const isValid = await validateStep(activeStep);
    if (isValid) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const onSubmit = async (data: EmployeeCreateInput) => {
    setLoading(true);
    try {
      const employeeData = {
        ...data,
        dependents,
      };

      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(employeeData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create employee');
      }

      const result = await response.json();
      console.log('Employee created successfully:', result);

      // Navigate back to list
      router.push('/list');
    } catch (error) {
      console.error('Error saving employee:', error);
      // TODO: Show error message to user
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/list');
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleCancel}
          sx={{ mr: 2 }}
        >
          Back to List
        </Button>
        <Typography variant="h4" component="h1">
          Add New Employee
        </Typography>
      </Box>

      {/* Stepper */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel
                StepIconComponent={() => step.icon}
                error={
                  (index === 0 &&
                    (!!errors.firstName ||
                      !!errors.lastName ||
                      !!errors.email)) ||
                  (index === 1 &&
                    (!!errors.payRate || !!errors.paychecksPerYear))
                }
              >
                {step.label}
              </StepLabel>
              <StepContent>
                <Box sx={{ mt: 2 }}>
                  {index === 0 && (
                    <Grid container spacing={3}>
                      <Grid size={6}>
                        <Controller
                          name="firstName"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label="First Name"
                              error={!!errors.firstName}
                              helperText={errors.firstName?.message}
                              required
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={6}>
                        <Controller
                          name="lastName"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label="Last Name"
                              error={!!errors.lastName}
                              helperText={errors.lastName?.message}
                              required
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={12}>
                        <Controller
                          name="email"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label="Email"
                              type="email"
                              error={!!errors.email}
                              helperText={errors.email?.message}
                              required
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                  )}

                  {index === 1 && (
                    <Grid container spacing={3}>
                      <Grid size={6}>
                        <Controller
                          name="payRate"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label="Pay Rate per Paycheck"
                              type="number"
                              error={!!errors.payRate}
                              helperText={
                                errors.payRate?.message ||
                                (!defaultsLoaded
                                  ? 'Loading default value...'
                                  : 'Default suggested value')
                              }
                              InputProps={{
                                startAdornment: '$',
                              }}
                              required
                              disabled={!defaultsLoaded}
                              onChange={(e) =>
                                field.onChange(parseFloat(e.target.value) || 0)
                              }
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={6}>
                        <Controller
                          name="paychecksPerYear"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label="Paychecks per Year"
                              type="number"
                              error={!!errors.paychecksPerYear}
                              helperText={
                                errors.paychecksPerYear?.message ||
                                (!defaultsLoaded
                                  ? 'Loading default value...'
                                  : 'Common: 12 (Monthly), 24 (Semi-monthly), 26 (Bi-weekly), 52 (Weekly)')
                              }
                              required
                              disabled={!defaultsLoaded}
                              onChange={(e) =>
                                field.onChange(parseInt(e.target.value) || 0)
                              }
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                  )}

                  {index === 2 && (
                    <Grid container spacing={3}>
                      <Grid size={12}>
                        <Typography variant="body2" color="text.secondary">
                          You can add dependents like spouse or children. This
                          step is optional.
                        </Typography>

                        {/* Add Dependent Form */}
                        <Box sx={{ mb: 2 }}>
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1,
                              alignItems: 'end',
                              flexWrap: 'wrap',
                              maxWidth: '600px',
                            }}
                          >
                            <Box sx={{ flex: '1 1 200px', minWidth: '120px' }}>
                              <TextField
                                fullWidth
                                label="First Name"
                                value={newDependent.firstName}
                                onChange={(e) =>
                                  setNewDependent({
                                    ...newDependent,
                                    firstName: e.target.value,
                                  })
                                }
                                size="small"
                              />
                            </Box>
                            <Box sx={{ flex: '1 1 200px', minWidth: '120px' }}>
                              <TextField
                                fullWidth
                                label="Last Name"
                                value={newDependent.lastName}
                                onChange={(e) =>
                                  setNewDependent({
                                    ...newDependent,
                                    lastName: e.target.value,
                                  })
                                }
                                size="small"
                              />
                            </Box>
                            <Box sx={{ flex: '0 0 auto', minWidth: '120px' }}>
                              <Button
                                variant="contained"
                                onClick={addDependent}
                                disabled={
                                  !newDependent.firstName.trim() ||
                                  !newDependent.lastName.trim()
                                }
                                startIcon={<PersonAddIcon />}
                                size="small"
                                fullWidth
                              >
                                Add Dependent
                              </Button>
                            </Box>
                          </Box>
                        </Box>

                        {/* Dependents List */}
                        {dependents.length > 0 && (
                          <Box>
                            <Box
                              sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
                            >
                              {dependents.map((dependent, index) => (
                                <Chip
                                  key={index}
                                  icon={<GroupIcon />}
                                  label={`${dependent.firstName} ${dependent.lastName}`}
                                  onDelete={() => removeDependent(index)}
                                  color="primary"
                                  variant="outlined"
                                  deleteIcon={<CrossIcon />}
                                />
                              ))}
                            </Box>
                          </Box>
                        )}
                      </Grid>
                    </Grid>
                  )}

                  <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                    <Button disabled={activeStep === 0} onClick={handleBack}>
                      Back
                    </Button>
                    {activeStep === steps.length - 1 ? (
                      <Button
                        variant="contained"
                        onClick={handleSubmit(onSubmit)}
                        disabled={loading}
                        startIcon={<SaveIcon />}
                      >
                        {loading ? 'Saving...' : 'Save Employee'}
                      </Button>
                    ) : (
                      <Button variant="contained" onClick={handleNext}>
                        Next
                      </Button>
                    )}
                  </Box>
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Summary */}
      {activeStep === steps.length - 1 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Employee Summary
          </Typography>
          <Grid container spacing={2}>
            <Grid size={6}>
              <Typography variant="body2" color="text.secondary">
                Name
              </Typography>
              <Typography variant="body1">
                {getValues('firstName')} {getValues('lastName')}
              </Typography>
            </Grid>
            <Grid size={6}>
              <Typography variant="body2" color="text.secondary">
                Email
              </Typography>
              <Typography variant="body1">{getValues('email')}</Typography>
            </Grid>
            <Grid size={6}>
              <Typography variant="body2" color="text.secondary">
                Annual Salary
              </Typography>
              <Typography variant="body1">
                $
                {(
                  (getValues('payRate') || 0) *
                  (getValues('paychecksPerYear') || 0)
                ).toLocaleString()}
              </Typography>
            </Grid>
            <Grid size={6}>
              <Typography variant="body2" color="text.secondary">
                Dependents
              </Typography>
              <Typography variant="body1">
                {dependents.length} dependents
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}
    </Container>
  );
};
