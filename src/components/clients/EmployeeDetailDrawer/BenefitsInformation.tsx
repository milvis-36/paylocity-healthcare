'use client';

import { EmployeeDetail } from '@/domain/viewmodels';
import { formatCurrency } from '@/utils';
import {
  ExpandMore as ExpandMoreIcon,
  HealthAndSafety as HealthIcon,
  AttachMoney as MoneyIcon,
  People as PeopleIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { FC } from 'react';

interface BenefitsInformationProps {
  employee: EmployeeDetail;
  isEditingDependents?: boolean;
  liveBenefits?: any;
  originalBenefits?: any;
  benefitsAccordionExpanded: boolean;
  onBenefitsAccordionChange: (expanded: boolean) => void;
}

export const BenefitsInformation: FC<BenefitsInformationProps> = ({
  employee,
  isEditingDependents = false,
  liveBenefits,
  originalBenefits,
  benefitsAccordionExpanded,
  onBenefitsAccordionChange,
}) => {
  return (
    <Accordion
      expanded={benefitsAccordionExpanded}
      onChange={(_, expanded) => onBenefitsAccordionChange(expanded)}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          '& .MuiAccordionSummary-content': {
            alignItems: 'flex-start',
            gap: 1,
            flexDirection: 'column',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <HealthIcon color="success" />
          <Typography variant="h6">Benefits Information</Typography>
        </Box>

        {/* Summary Cards - always visible in header */}
        <Grid container spacing={2} sx={{ width: '100%' }}>
          <Grid size={4}>
            <Box sx={{ textAlign: 'center', p: 1 }}>
              <Typography variant="h6" color="success.main" gutterBottom>
                {formatCurrency(employee.benefitsCost.employeeCost)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Employee Cost
              </Typography>
            </Box>
          </Grid>
          <Grid size={4}>
            <Box sx={{ textAlign: 'center', p: 1 }}>
              {isEditingDependents && liveBenefits ? (
                <>
                  <Typography
                    variant="h5"
                    color="info.main"
                    gutterBottom
                    sx={{ fontWeight: 'bold' }}
                  >
                    {formatCurrency(
                      liveBenefits.dependents.reduce(
                        (sum: number, dep: any) => sum + dep.finalCost,
                        0,
                      ),
                    )}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    New Dependent Costs
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      textDecoration: 'line-through',
                      opacity: 0.7,
                    }}
                  >
                    {formatCurrency(originalBenefits?.dependentCosts || 0)}
                  </Typography>
                  <Typography
                    variant="caption"
                    color={
                      liveBenefits.dependents.reduce(
                        (sum: number, dep: any) => sum + dep.finalCost,
                        0,
                      ) >= (originalBenefits?.dependentCosts || 0)
                        ? 'error.main'
                        : 'success.main'
                    }
                    sx={{ display: 'block', mt: 0.5 }}
                  >
                    {liveBenefits.dependents.reduce(
                      (sum: number, dep: any) => sum + dep.finalCost,
                      0,
                    ) >= (originalBenefits?.dependentCosts || 0)
                      ? '+'
                      : ''}
                    {formatCurrency(
                      liveBenefits.dependents.reduce(
                        (sum: number, dep: any) => sum + dep.finalCost,
                        0,
                      ) - (originalBenefits?.dependentCosts || 0),
                    )}
                  </Typography>
                </>
              ) : (
                <>
                  <Typography variant="h6" color="info.main" gutterBottom>
                    {formatCurrency(employee.benefitsCost.dependentCosts)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Dependent Costs
                  </Typography>
                </>
              )}
            </Box>
          </Grid>
          <Grid size={4}>
            <Box sx={{ textAlign: 'center', p: 1 }}>
              {isEditingDependents && liveBenefits ? (
                <>
                  <Typography
                    variant="h5"
                    color="primary.main"
                    gutterBottom
                    sx={{ fontWeight: 'bold' }}
                  >
                    {formatCurrency(liveBenefits.total.yearlyCost)}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    New Total Annual
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      textDecoration: 'line-through',
                      opacity: 0.7,
                    }}
                  >
                    {formatCurrency(originalBenefits?.yearlyCost || 0)}
                  </Typography>
                  <Typography
                    variant="caption"
                    color={
                      liveBenefits.total.yearlyCost >=
                      (originalBenefits?.yearlyCost || 0)
                        ? 'error.main'
                        : 'success.main'
                    }
                    sx={{ display: 'block', mt: 0.5 }}
                  >
                    {liveBenefits.total.yearlyCost >=
                    (originalBenefits?.yearlyCost || 0)
                      ? '+'
                      : ''}
                    {formatCurrency(
                      liveBenefits.total.yearlyCost -
                        (originalBenefits?.yearlyCost || 0),
                    )}
                  </Typography>
                </>
              ) : (
                <>
                  <Typography variant="h6" color="success.main" gutterBottom>
                    {formatCurrency(employee.benefitsCost.yearlyCost)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total Annual
                  </Typography>
                </>
              )}
            </Box>
          </Grid>
        </Grid>
      </AccordionSummary>
      <AccordionDetails>
        {/* Individual Breakdown Table */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
            Individual Breakdown
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell sx={{ fontWeight: 'medium' }}>Person</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'medium' }}>
                    Per Year
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'medium' }}>
                    Per Paycheck
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {/* Employee Row */}
                <TableRow sx={{ bgcolor: 'primary.50' }}>
                  <TableCell>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <PersonIcon
                        sx={{ fontSize: 16, color: 'primary.main' }}
                      />
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {employee.firstName} {employee.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Employee
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'medium' }}>
                    {formatCurrency(employee.benefitsCost.employeeCost)}
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'medium' }}>
                    {formatCurrency(
                      employee.benefitsCost.employeeCost /
                        employee.paychecksPerYear,
                    )}
                  </TableCell>
                </TableRow>

                {/* Individual Dependents Rows */}
                {employee.dependents.map((dependent, index) => (
                  <TableRow
                    key={dependent.id}
                    sx={{
                      bgcolor: index % 2 === 0 ? 'grey.25' : 'white',
                    }}
                  >
                    <TableCell>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                        }}
                      >
                        <PeopleIcon
                          sx={{
                            fontSize: 16,
                            color: 'secondary.main',
                          }}
                        />
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {dependent.firstName} {dependent.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {dependent.relationship} • Dependent
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'medium' }}>
                      {formatCurrency(
                        employee.benefitsCost.dependentCosts /
                          Math.max(employee.dependents.length, 1),
                      )}
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'medium' }}>
                      {formatCurrency(
                        employee.benefitsCost.dependentCosts /
                          Math.max(employee.dependents.length, 1) /
                          employee.paychecksPerYear,
                      )}
                    </TableCell>
                  </TableRow>
                ))}

                {/* Total Row */}
                <TableRow sx={{ bgcolor: 'primary.100' }}>
                  <TableCell
                    sx={{
                      fontWeight: 'bold',
                      borderTop: 2,
                      borderColor: 'primary.main',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <MoneyIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                      Total Benefits Cost
                    </Box>
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      fontWeight: 'bold',
                      color: 'primary.main',
                      borderTop: 2,
                      borderColor: 'primary.main',
                    }}
                  >
                    {formatCurrency(employee.benefitsCost.yearlyCost)}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      fontWeight: 'bold',
                      color: 'primary.main',
                      borderTop: 2,
                      borderColor: 'primary.main',
                    }}
                  >
                    {formatCurrency(employee.benefitsCost.costPerPaycheck)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Additional Info */}
        <List dense>
          <ListItem>
            <ListItemIcon>
              <MoneyIcon color="action" />
            </ListItemIcon>
            <ListItemText
              primary="Cost per Paycheck"
              secondary={formatCurrency(employee.benefitsCost.costPerPaycheck)}
            />
          </ListItem>
          {employee.benefitsCost.discountApplied > 0 && (
            <ListItem>
              <ListItemIcon>
                <MoneyIcon color="action" />
              </ListItemIcon>
              <ListItemText
                primary="Discount Applied"
                secondary={formatCurrency(
                  employee.benefitsCost.discountApplied,
                )}
              />
            </ListItem>
          )}
        </List>
      </AccordionDetails>
    </Accordion>
  );
};
