'use client';

import {
  // DeleteConfirmDialog,
  EmployeeCard,
  EmployeeDetailDrawer,
} from '@/components/clients';
import { Dependent } from '@/db/schema';
import { EmployeeDetail, EmployeeInfo } from '@/domain/viewmodels';
import { useEmployeeInfosQuery } from '@/hooks';
import { Add as AddIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Container,
  Grid,
  Skeleton,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { FC, useState } from 'react';

const ListPage: FC = () => {
  const router = useRouter();
  const [dependents, setDependents] = useState<Record<string, Dependent[]>>({});

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
    null,
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] =
    useState<EmployeeDetail | null>(null);

  // Use the query hook to fetch employees
  const {
    data: employees = [],
    isLoading,
    error,
    refetch,
  } = useEmployeeInfosQuery();

  const handleEmployeeClick = (employeeId: EmployeeInfo['id']) => {
    // Find employee by email and use email as ID
    setSelectedEmployeeId(employeeId);
  };

  const handleDrawerClose = () => {
    setSelectedEmployeeId(null);
  };

  const handleRefresh = () => {
    refetch();
  };

  const handleAddEmployee = () => {
    router.push('/add-employee');
  };

  const handleEditEmployee = (employee: EmployeeDetail) => {
    // In real app, this would navigate to edit page or open edit modal
    console.log('Edit employee:', employee);
    // router.push(`/edit-employee/${employee.id}`);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    // For delete operation, we need to create a minimal EmployeeDetail object
    // since we only have EmployeeInfo from the list
    const employeeInfo = employees.find((emp) => emp.email === employeeId);
    if (employeeInfo) {
      const employeeDetail: EmployeeDetail = {
        id: employeeId, // Use email as ID for now
        firstName: employeeInfo.firstName,
        lastName: employeeInfo.lastName,
        email: employeeInfo.email,
        payRate: employeeInfo.payRate,
        paychecksPerYear: employeeInfo.paychecksPerYear,
        createdDate: new Date().toISOString(), // Mock date
        dependents: [],
        benefitsCost: {
          employeeCost: 0,
          dependentCosts: 0,
          yearlyCost: 0,
          costPerPaycheck: 0,
          discountApplied: 0,
        },
      };
      setEmployeeToDelete(employeeDetail);
      setDeleteDialogOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!employeeToDelete) return;

    setDeleteLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Delete employee logic - in real app this would be an API call
      // For now, we'll just close the dialog and let the query refetch
      setDeleteDialogOpen(false);
      setEmployeeToDelete(null);
      setSelectedEmployeeId(null);

      // Refetch the data to update the UI
      refetch();
    } catch (error) {
      console.error('Error deleting employee:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setEmployeeToDelete(null);
  };

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Employee List
        </Typography>
        <Grid container spacing={3}>
          {Array.from({ length: 8 }).map((_, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Skeleton variant="rectangular" height={300} />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Error loading employees: {error.message}
        </Alert>
        <Button variant="contained" onClick={() => refetch()}>
          Retry
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: { xs: 2, sm: 0 },
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Employee List
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {employees.length} employees •{' '}
            {Object.values(dependents).flat().length} total dependents
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            minWidth: { xs: '100%', sm: 'auto' },
          }}
        >
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddEmployee}
            color="primary"
            fullWidth={false}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Add Employee
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            fullWidth={false}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Employee Grid */}
      <Grid container spacing={3}>
        {employees.map((employee) => (
          <Grid key={employee.email} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <EmployeeCard employee={employee} onClick={handleEmployeeClick} />
          </Grid>
        ))}
      </Grid>

      {/* Empty State */}
      {employees.length === 0 && (
        <Alert severity="info" sx={{ mt: 4 }}>
          No employees found. Please add some employees to get started.
        </Alert>
      )}

      {/* Employee Detail Drawer */}
      <EmployeeDetailDrawer
        onClose={handleDrawerClose}
        employeeId={selectedEmployeeId}
        onEdit={handleEditEmployee}
        onDelete={handleDeleteEmployee}
      />

      {/* Delete Confirmation Dialog */}
      {/* <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        employee={employeeToDelete}
        loading={deleteLoading}
      /> */}
    </Container>
  );
};
export default ListPage;
