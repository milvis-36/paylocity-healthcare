'use client';

import {
  ArrowBack as ArrowBackIcon,
  People as PeopleIcon,
  Person as PersonIcon,
  Save as SaveIcon,
  Work as WorkIcon,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Container,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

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
    icon: <PeopleIcon />,
  },
];

export default function AddEmployeePage() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    payRate: '',
    paychecksPerYear: '26',
    employeeBenefitsCost: '1000',
    dependentBenefitsCost: '500',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 0) {
      if (!formData.firstName.trim())
        newErrors.firstName = 'First name is required';
      if (!formData.lastName.trim())
        newErrors.lastName = 'Last name is required';
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Invalid email format';
      }
    }

    if (step === 1) {
      if (!formData.payRate || parseFloat(formData.payRate) <= 0) {
        newErrors.payRate = 'Pay rate must be greater than 0';
      }
      if (
        !formData.paychecksPerYear ||
        parseInt(formData.paychecksPerYear) <= 0
      ) {
        newErrors.paychecksPerYear =
          'Paychecks per year must be greater than 0';
      }
    }

    if (step === 2) {
      if (
        !formData.employeeBenefitsCost ||
        parseFloat(formData.employeeBenefitsCost) < 0
      ) {
        newErrors.employeeBenefitsCost =
          'Employee benefits cost cannot be negative';
      }
      if (
        !formData.dependentBenefitsCost ||
        parseFloat(formData.dependentBenefitsCost) < 0
      ) {
        newErrors.dependentBenefitsCost =
          'Dependent benefits cost cannot be negative';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return;

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // In real app, this would save to database
      console.log('Saving employee:', formData);

      // Navigate back to list
      router.push('/list');
    } catch (error) {
      console.error('Error saving employee:', error);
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
                error={Object.keys(errors).some((key) =>
                  [
                    'firstName',
                    'lastName',
                    'email',
                    'payRate',
                    'paychecksPerYear',
                    'employeeBenefitsCost',
                    'dependentBenefitsCost',
                  ].includes(key),
                )}
              >
                {step.label}
              </StepLabel>
              <StepContent>
                <Box sx={{ mt: 2 }}>
                  {index === 0 && (
                    <Grid container spacing={3}>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="First Name"
                          value={formData.firstName}
                          onChange={(e) =>
                            handleInputChange('firstName', e.target.value)
                          }
                          error={!!errors.firstName}
                          helperText={errors.firstName}
                          required
                        />
                      </Grid>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Last Name"
                          value={formData.lastName}
                          onChange={(e) =>
                            handleInputChange('lastName', e.target.value)
                          }
                          error={!!errors.lastName}
                          helperText={errors.lastName}
                          required
                        />
                      </Grid>
                      <Grid size={12}>
                        <TextField
                          fullWidth
                          label="Email"
                          type="email"
                          value={formData.email}
                          onChange={(e) =>
                            handleInputChange('email', e.target.value)
                          }
                          error={!!errors.email}
                          helperText={errors.email}
                          required
                        />
                      </Grid>
                    </Grid>
                  )}

                  {index === 1 && (
                    <Grid container spacing={3}>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Pay Rate per Paycheck"
                          type="number"
                          value={formData.payRate}
                          onChange={(e) =>
                            handleInputChange('payRate', e.target.value)
                          }
                          error={!!errors.payRate}
                          helperText={errors.payRate}
                          InputProps={{
                            startAdornment: '$',
                          }}
                          required
                        />
                      </Grid>
                      <Grid size={6}>
                        <FormControl
                          fullWidth
                          error={!!errors.paychecksPerYear}
                        >
                          <InputLabel>Paychecks per Year</InputLabel>
                          <Select
                            value={formData.paychecksPerYear}
                            label="Paychecks per Year"
                            onChange={(e) =>
                              handleInputChange(
                                'paychecksPerYear',
                                e.target.value,
                              )
                            }
                          >
                            <MenuItem value="12">12 (Monthly)</MenuItem>
                            <MenuItem value="24">24 (Semi-monthly)</MenuItem>
                            <MenuItem value="26">26 (Bi-weekly)</MenuItem>
                            <MenuItem value="52">52 (Weekly)</MenuItem>
                          </Select>
                          {errors.paychecksPerYear && (
                            <FormHelperText>
                              {errors.paychecksPerYear}
                            </FormHelperText>
                          )}
                        </FormControl>
                      </Grid>
                    </Grid>
                  )}

                  {index === 2 && (
                    <Grid container spacing={3}>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Employee Benefits Cost (per year)"
                          type="number"
                          value={formData.employeeBenefitsCost}
                          onChange={(e) =>
                            handleInputChange(
                              'employeeBenefitsCost',
                              e.target.value,
                            )
                          }
                          error={!!errors.employeeBenefitsCost}
                          helperText={errors.employeeBenefitsCost}
                          InputProps={{
                            startAdornment: '$',
                          }}
                          required
                        />
                      </Grid>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Dependent Benefits Cost (per year)"
                          type="number"
                          value={formData.dependentBenefitsCost}
                          onChange={(e) =>
                            handleInputChange(
                              'dependentBenefitsCost',
                              e.target.value,
                            )
                          }
                          error={!!errors.dependentBenefitsCost}
                          helperText={errors.dependentBenefitsCost}
                          InputProps={{
                            startAdornment: '$',
                          }}
                          required
                        />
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
                        onClick={handleSubmit}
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
                {formData.firstName} {formData.lastName}
              </Typography>
            </Grid>
            <Grid size={6}>
              <Typography variant="body2" color="text.secondary">
                Email
              </Typography>
              <Typography variant="body1">{formData.email}</Typography>
            </Grid>
            <Grid size={6}>
              <Typography variant="body2" color="text.secondary">
                Annual Salary
              </Typography>
              <Typography variant="body1">
                $
                {(
                  parseFloat(formData.payRate) *
                  parseInt(formData.paychecksPerYear)
                ).toLocaleString()}
              </Typography>
            </Grid>
            <Grid size={6}>
              <Typography variant="body2" color="text.secondary">
                Benefits Cost
              </Typography>
              <Typography variant="body1">
                ${parseFloat(formData.employeeBenefitsCost).toLocaleString()}
                /year
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}
    </Container>
  );
}
