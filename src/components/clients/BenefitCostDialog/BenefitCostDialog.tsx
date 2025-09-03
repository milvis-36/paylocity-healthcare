'use client';

import { BenefitCost } from '@/domain/entities';
import { useCreateBenefitCostMutation } from '@/hooks';
import { Add as AddIcon } from '@mui/icons-material';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  TextField,
} from '@mui/material';
import { FC, useRef } from 'react';

interface BenefitCostDialogProps {
  open: boolean;
  onClose: () => void;
  benefitCosts: BenefitCost | undefined;
}

export const BenefitCostDialog: FC<BenefitCostDialogProps> = ({
  open,
  onClose,
  benefitCosts,
}) => {
  const createBenefitCostMutation = useCreateBenefitCostMutation();

  const employeeCostRef = useRef<HTMLInputElement>(null);
  const dependentCostRef = useRef<HTMLInputElement>(null);

  const addBenefitCost = async () => {
    const employeeCost = Number(employeeCostRef.current?.value || 0);
    const dependentCost = Number(dependentCostRef.current?.value || 0);

    const isSame =
      employeeCost === benefitCosts?.employeeCost &&
      dependentCost === benefitCosts?.dependentCost;

    if (employeeCost + dependentCost === 0 || isSame) {
      onClose();
      return;
    }

    try {
      await createBenefitCostMutation.mutateAsync({
        employeeCost,
        dependentCost,
      });

      onClose();
    } catch (error) {
      console.error('Error creating benefit cost:', error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Update Benefit Cost</DialogTitle>
      <DialogContent>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
            pt: 1,
          }}
        >
          <TextField
            id="employeeCost"
            label="Employee Cost"
            type="number"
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
            inputRef={employeeCostRef}
            fullWidth
            size="small"
            defaultValue={benefitCosts?.employeeCost ?? 1000}
          />
          <TextField
            id="dependentCost"
            label="Dependent Cost"
            type="number"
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
            inputRef={dependentCostRef}
            fullWidth
            size="small"
            defaultValue={benefitCosts?.dependentCost ?? 500}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={addBenefitCost}
          startIcon={<AddIcon />}
          disabled={createBenefitCostMutation.isPending}
        >
          {createBenefitCostMutation.isPending
            ? 'Creating...'
            : 'Update Benefit Cost'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
