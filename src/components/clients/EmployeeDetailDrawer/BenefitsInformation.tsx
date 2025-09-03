'use client';

import { DependentDetail, EmployeeDetail } from '@/domain/viewmodels';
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
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { FC } from 'react';
import { CostCalculator } from '../../../domain/services/CostCalculator';
import { CostDiff } from './CostDiff';

interface BenefitsInformationProps {
  employee: EmployeeDetail;
  liveDependents: DependentDetail[] | undefined;
  benefitsAccordionExpanded: boolean;
  onBenefitsAccordionChange: (expanded: boolean) => void;
}

const costCalculator = new CostCalculator();

export const BenefitsInformation: FC<BenefitsInformationProps> = ({
  employee,
  liveDependents = [],
  benefitsAccordionExpanded,
  onBenefitsAccordionChange,
}) => {
  const originalCost = costCalculator.calculateTotalEmployeeCost({
    cost: employee.benefitsCost.employeeCost,
    dependentCost: employee.benefitsCost.dependentCosts,
    dependents: employee.dependents,
    discountPercentage: employee.discountPercentage,
    paychecksPerYear: employee.paychecksPerYear,
  });

  const liveCost = costCalculator.calculateTotalEmployeeCost({
    cost: employee.benefitsCost.employeeCost,
    dependentCost: employee.benefitsCost.dependentCosts,
    dependents: liveDependents,
    discountPercentage: employee.discountPercentage,
    paychecksPerYear: employee.paychecksPerYear,
  });

  const diff = {
    dependentCost: liveCost.dependentCost - originalCost.dependentCost,
    totalCost: liveCost.totalCost - originalCost.totalCost,
  };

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
            <Stack
              sx={{
                textAlign: 'center',
                p: 1,
                height: '100%',
                justifyContent: 'space-between',
              }}
            >
              <Typography variant="h6" color="success.main" gutterBottom>
                {formatCurrency(liveCost.employeeCost)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Employee Cost
              </Typography>
            </Stack>
          </Grid>
          <Grid size={4}>
            <CostDiff
              diff={diff.dependentCost}
              value={liveCost.dependentCost}
              label="Dependent Costs"
            />
          </Grid>
          <Grid size={4}>
            <CostDiff
              diff={diff.totalCost}
              value={liveCost.totalCost}
              label="Total Annual"
            />
          </Grid>
        </Grid>
      </AccordionSummary>
      <AccordionDetails>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
            Individual Breakdown
          </Typography>
          <TableContainer>
            <Table size="small">
              <caption>
                Benefits cost breakdown showing annual and per-paycheck costs
                for employee and dependents
              </caption>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell scope="col" sx={{ fontWeight: 'medium' }}>
                    Person
                  </TableCell>
                  <TableCell
                    scope="col"
                    align="center"
                    sx={{ fontWeight: 'medium' }}
                  >
                    Per Year
                  </TableCell>
                  <TableCell
                    scope="col"
                    align="center"
                    sx={{ fontWeight: 'medium' }}
                  >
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
                    <Stack>
                      {formatCurrency(liveCost.employeeCost)}
                      <Typography variant="caption" color="text.secondary">
                        {employee.discountPercentage > 0 &&
                          ` -${employee.discountPercentage}%`}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'medium' }}>
                    {formatCurrency(
                      liveCost.employeeCost / employee.paychecksPerYear,
                    )}
                  </TableCell>
                </TableRow>

                {/* Individual Dependents Rows */}
                {liveDependents.map((dependent, index) => (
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
                            Dependent
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'medium' }}>
                      <Stack>
                        {formatCurrency(
                          costCalculator.calculateDependentCosts({
                            dependentCost: employee.benefitsCost.dependentCosts,
                            dependents: [dependent],
                          }).totalDependentCosts,
                        )}
                        {dependent.discountPercentage > 0 && (
                          <Typography variant="caption" color="text.secondary">
                            {dependent.discountPercentage > 0 &&
                              ` -${dependent.discountPercentage}%`}
                          </Typography>
                        )}
                      </Stack>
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
                    {formatCurrency(liveCost.totalCost)}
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
                    {formatCurrency(liveCost.costPerPaycheck)}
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
