import { Employee } from '@/domain/entities';
import { DiscountCalculator } from '@/domain/services/DiscountService/DiscountCalculator';
import { DependentDetail } from '@/domain/viewmodels';
import {
  useDeleteEmployeeMutation,
  useDiscountsQuery,
  useEmployeeDetailQuery,
  useUpdateDependentsCommitableMutation,
} from '@/hooks';
import { useEmployeeDependentsQuery } from '@/hooks/queries';
import { Close as CloseIcon, Delete as DeleteIcon } from '@mui/icons-material';
import {
  Box,
  CircularProgress,
  Drawer,
  IconButton,
  Typography,
} from '@mui/material';
import { FC, useMemo, useState } from 'react';
import { DeleteConfirmDialog } from '../EmployeeCard/DeleteConfirmDialog';
import { BenefitsInformation } from './BenefitsInformation';
import { DependentsSection } from './DependentsSection';
import { EditableEmployeeName } from './EditableEmployeeName';
import { EmploymentDetails } from './EmploymentDetails';

interface EmployeeDetailDrawerProps {
  onClose: () => void;
  employeeId: Employee['id'] | null;
}

export const EmployeeDetailDrawer: FC<EmployeeDetailDrawerProps> = (props) => {
  const { onClose, employeeId } = props;

  const open = Boolean(employeeId);
  const [isEditingDependents, setIsEditingDependents] = useState(false);
  const [benefitsAccordionExpanded, setBenefitsAccordionExpanded] =
    useState(false);
  const [dependentsAccordionExpanded, setDependentsAccordionExpanded] =
    useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const discountsQuery = useDiscountsQuery();
  const employeeDetailQuery = useEmployeeDetailQuery(employeeId);
  const { data: liveDependents, isLoading: isLoadingLiveDependents } =
    useEmployeeDependentsQuery({
      employeeId: employeeId ?? '',
      enabled: employeeDetailQuery.status === 'success',
    });

  const deleteEmployeeMutation = useDeleteEmployeeMutation();
  const updateDependentsMutation = useUpdateDependentsCommitableMutation(
    employeeId ?? '',
  );

  const discountCalculator = useMemo(() => {
    return new DiscountCalculator({
      discounts: discountsQuery.data ?? [],
    });
  }, [discountsQuery.data]);

  const isLoading =
    employeeDetailQuery.isLoading ||
    discountsQuery.isLoading ||
    isLoadingLiveDependents;
  if (isLoading || !employeeDetailQuery.data) {
    return (
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 500, md: 600 },
            maxWidth: '100vw',
          },
        }}
      >
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CircularProgress />
          {open && (
            <Typography variant="body1" sx={{ mt: 2 }}>
              Loading employee details...
            </Typography>
          )}
        </Box>
      </Drawer>
    );
  }

  if (employeeDetailQuery.error) {
    return (
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 500, md: 600 },
            maxWidth: '100vw',
          },
        }}
      >
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
          }}
        >
          <Typography variant="h6" color="error" gutterBottom>
            Load failed
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            Failed to load employee details. Please try again.
          </Typography>
        </Box>
      </Drawer>
    );
  }

  const employee = employeeDetailQuery.data;

  // Dependents editing functions
  const startEditingDependents = () => {
    setIsEditingDependents(true);
    setBenefitsAccordionExpanded(false);
    setDependentsAccordionExpanded(true);
  };

  const cancelEditingDependents = () => {
    setIsEditingDependents(false);
    setBenefitsAccordionExpanded(false);
    updateDependentsMutation.cancelMutation();
  };

  const addDependent = (dependent: { firstName: string; lastName: string }) => {
    if (!employeeId) {
      return;
    }

    const newDependent: DependentDetail = {
      id: `temp-${Date.now()}`,
      firstName: dependent.firstName,
      lastName: dependent.lastName,
      createdAt: new Date().toISOString(),
      discountPercentage: discountCalculator.calculateDiscountPercentage({
        firstName: dependent.firstName,
      }),
      isNew: true,
    };
    updateDependentsMutation.mutate([...(liveDependents ?? []), newDependent]);
  };

  const removeDependent = (dependent: DependentDetail) => {
    updateDependentsMutation.mutate([
      ...(liveDependents ?? []).filter((d) => d.id !== dependent.id),
    ]);
  };

  const saveDependents = () => {
    updateDependentsMutation.commitAsync();
    setIsEditingDependents(false);
    setBenefitsAccordionExpanded(true);
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    await deleteEmployeeMutation.mutateAsync(employee.id);

    setDeleteDialogOpen(false);
    onClose();
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={() => {
        onClose();
        setIsEditingDependents(false);
        updateDependentsMutation.cancelMutation();
      }}
      sx={{
        '& .MuiDrawer-paper': {
          width: { xs: '100%', sm: 500, md: 600 },
          maxWidth: '100vw',
        },
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box
          sx={{
            p: 3,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              right: 16,
              top: 16,
              display: 'flex',
              gap: 1,
              zIndex: 1,
            }}
          >
            <IconButton
              onClick={handleDeleteClick}
              sx={{ color: 'error.contrastText' }}
              title="Delete Employee"
            >
              <DeleteIcon />
            </IconButton>
            <IconButton
              onClick={onClose}
              sx={{ color: 'primary.contrastText' }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          <EditableEmployeeName employee={employee} />
        </Box>

        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          <EmploymentDetails employee={employee} />

          <BenefitsInformation
            employee={employee}
            liveDependents={liveDependents}
            benefitsAccordionExpanded={benefitsAccordionExpanded}
            onBenefitsAccordionChange={setBenefitsAccordionExpanded}
          />

          <DependentsSection
            isEditingDependents={isEditingDependents}
            editableDependents={liveDependents}
            dependentsAccordionExpanded={dependentsAccordionExpanded}
            isSaving={updateDependentsMutation.isPending}
            onDependentsAccordionChange={setDependentsAccordionExpanded}
            onStartEditing={startEditingDependents}
            onSaveDependents={saveDependents}
            onCancelEditing={cancelEditingDependents}
            onAddDependent={addDependent}
            onRemoveDependent={(dependent) => removeDependent(dependent)}
          />
        </Box>
      </Box>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        employee={employee}
        loading={deleteEmployeeMutation.isPending}
      />
    </Drawer>
  );
};
