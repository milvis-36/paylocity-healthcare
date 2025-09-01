'use client';

import { BenefitCost } from '@/domain/entities/BenefitCost';
import { Dependent, Relationship } from '@/domain/entities/Dependent';
import { Employee } from '@/domain/entities/Employee';
import { BenefitsCalculationService } from '@/domain/services/BenefitsCalculationService';
import { useEmployeeDetailQuery } from '@/hooks';
import { getInitials } from '@/utils';
import { Close as CloseIcon, Delete as DeleteIcon } from '@mui/icons-material';
import {
  Avatar,
  Box,
  CircularProgress,
  Drawer,
  IconButton,
  Typography,
} from '@mui/material';
import { FC, useState } from 'react';
import { BenefitsInformation } from './BenefitsInformation';
import { DependentsSection } from './DependentsSection';
import { EmploymentDetails } from './EmploymentDetails';

interface EmployeeDetailDrawerProps {
  onClose: () => void;
  employeeId: string | null;
  onDelete?: (employeeId: string) => void;
}

interface EditableDependent {
  id: string;
  firstName: string;
  lastName: string;
  relationship: Relationship;
  createdAt: string;
  isNew?: boolean;
}

export const EmployeeDetailDrawer: FC<EmployeeDetailDrawerProps> = (props) => {
  const { onClose, employeeId, onDelete } = props;

  const open = Boolean(employeeId);
  const [isEditingDependents, setIsEditingDependents] = useState(false);
  const [editableDependents, setEditableDependents] = useState<
    EditableDependent[]
  >([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [benefitsAccordionExpanded, setBenefitsAccordionExpanded] =
    useState(false);
  const [dependentsAccordionExpanded, setDependentsAccordionExpanded] =
    useState(false);

  const {
    data: employee,
    isLoading: isLoadingEmployeeDetail,
    error: employeeDetailError,
  } = useEmployeeDetailQuery(employeeId);

  const benefitsService = new BenefitsCalculationService();

  // Initialize editable dependents when employee data loads
  useState(() => {
    if (employee && editableDependents.length === 0) {
      setEditableDependents(
        employee.dependents.map((dep) => ({
          id: dep.id,
          firstName: dep.firstName,
          lastName: dep.lastName,
          relationship: dep.relationship as Relationship,
          createdAt: dep.createdAt,
        })),
      );
      // Open benefits accordion when employee data loads (if not editing)
      if (!isEditingDependents) {
        setBenefitsAccordionExpanded(true);
      }
    }
  });

  if (!employeeId || !open) return null;

  if (isLoadingEmployeeDetail) {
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
          <Typography variant="body1" sx={{ mt: 2 }}>
            Načítání detailů zaměstnance...
          </Typography>
        </Box>
      </Drawer>
    );
  }

  if (employeeDetailError || !employee) {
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
            Chyba při načítání
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            Nepodařilo se načíst detail zaměstnance. Zkuste to prosím znovu.
          </Typography>
        </Box>
      </Drawer>
    );
  }

  // Dependents editing functions
  const startEditingDependents = () => {
    setEditableDependents(
      employee.dependents.map((dep) => ({
        id: dep.id,
        firstName: dep.firstName,
        lastName: dep.lastName,
        relationship: dep.relationship as Relationship,
        createdAt: dep.createdAt,
      })),
    );
    setIsEditingDependents(true);
    setHasChanges(false);
    setBenefitsAccordionExpanded(false); // Collapse benefits accordion when editing starts
    setDependentsAccordionExpanded(true); // Always open dependents accordion when editing starts
  };

  const cancelEditingDependents = () => {
    setIsEditingDependents(false);
    setHasChanges(false);
    setBenefitsAccordionExpanded(true); // Reopen benefits accordion when editing is cancelled
  };

  const addDependent = () => {
    const newDependent: EditableDependent = {
      id: `temp-${Date.now()}`,
      firstName: '',
      lastName: '',
      relationship: 'child',
      createdAt: new Date().toISOString(),
      isNew: true,
    };
    setEditableDependents([newDependent, ...editableDependents]);
    setHasChanges(true);
  };

  const removeDependent = (index: number) => {
    setEditableDependents(editableDependents.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const updateDependent = (
    index: number,
    field: keyof EditableDependent,
    value: string,
  ) => {
    setEditableDependents(
      editableDependents.map((dep, i) =>
        i === index ? { ...dep, [field]: value } : dep,
      ),
    );
    setHasChanges(true);
  };

  const saveDependents = async () => {
    // TODO: Implement API call to save dependents
    console.log('Saving dependents:', editableDependents);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setIsEditingDependents(false);
    setHasChanges(false);
    setBenefitsAccordionExpanded(true); // Reopen benefits accordion when editing is saved
    // In real app, you would update the employee data here
  };

  // Calculate live preview of benefits costs
  const getLiveBenefitsPreview = () => {
    try {
      const tempEmployee = new Employee(
        employee.id,
        employee.firstName,
        employee.lastName,
        employee.email,
        new BenefitCost(
          employee.id,
          employee.payRate,
          'USD',
          'employee',
          new Date(),
        ),
        employee.paychecksPerYear,
        employee.payRate,
        new Date(employee.createdDate),
      );

      // Add dependents to the employee
      editableDependents.forEach((dep) => {
        tempEmployee.addDependent(
          new Dependent(
            dep.id,
            dep.firstName,
            dep.lastName,
            dep.relationship,
            new BenefitCost(dep.id, 500, 'USD', 'dependent', new Date()),
            employee.id,
            new Date(dep.createdAt),
          ),
        );
      });

      return benefitsService.getBenefitsBreakdown(tempEmployee);
    } catch {
      return null;
    }
  };

  const liveBenefits = getLiveBenefitsPreview();
  const originalBenefits = employee.benefitsCost;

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
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box
          sx={{
            p: 3,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            position: 'relative',
          }}
        >
          {/* Action Buttons - positioned absolutely on top */}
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
            {onDelete && (
              <IconButton
                onClick={() => onDelete(employee.id)}
                sx={{ color: 'error.contrastText' }}
                title="Delete Employee"
              >
                <DeleteIcon />
              </IconButton>
            )}
            <IconButton
              onClick={onClose}
              sx={{ color: 'primary.contrastText' }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Employee Info - with responsive layout */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'center', sm: 'flex-start' },
              textAlign: { xs: 'center', sm: 'left' },
              pt: { xs: 6, sm: 0 }, // Add top padding on mobile to avoid button overlap
              mb: 2,
            }}
          >
            <Avatar
              sx={{
                width: { xs: 60, sm: 80 },
                height: { xs: 60, sm: 80 },
                bgcolor: 'primary.contrastText',
                color: 'primary.main',
                fontSize: { xs: '1.5rem', sm: '2rem' },
                fontWeight: 'bold',
                mr: { xs: 0, sm: 3 },
                mb: { xs: 2, sm: 0 },
              }}
            >
              {getInitials(employee.firstName, employee.lastName)}
            </Avatar>
            <Box>
              <Typography
                variant="h4"
                component="h1"
                gutterBottom
                sx={{
                  fontSize: { xs: '1.5rem', sm: '2.125rem' },
                }}
              >
                {employee.firstName} {employee.lastName}
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  opacity: 0.9,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  mb: 0.5,
                }}
              >
                {employee.email}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  opacity: 0.7,
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                }}
              >
                {employee.id}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {/* Employment Details */}
          <EmploymentDetails employee={employee} />

          {/* Benefits Information */}
          <BenefitsInformation
            employee={employee}
            isEditingDependents={isEditingDependents}
            liveBenefits={liveBenefits}
            originalBenefits={originalBenefits}
            benefitsAccordionExpanded={benefitsAccordionExpanded}
            onBenefitsAccordionChange={setBenefitsAccordionExpanded}
          />

          {/* Dependents */}
          <DependentsSection
            employee={employee}
            isEditingDependents={isEditingDependents}
            editableDependents={editableDependents}
            hasChanges={hasChanges}
            dependentsAccordionExpanded={dependentsAccordionExpanded}
            onDependentsAccordionChange={setDependentsAccordionExpanded}
            onStartEditing={startEditingDependents}
            onSaveDependents={saveDependents}
            onCancelEditing={cancelEditingDependents}
            onAddDependent={addDependent}
            onRemoveDependent={removeDependent}
            onUpdateDependent={updateDependent}
          />
        </Box>
      </Box>
    </Drawer>
  );
};
