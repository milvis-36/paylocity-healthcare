'use client';

import { EmployeeDetail } from '@/domain/viewmodels';
import { formatCurrency, formatPayRate } from '@/utils';
import {
  CalendarToday as CalendarIcon,
  ExpandMore as ExpandMoreIcon,
  Work as WorkIcon,
} from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import { FC } from 'react';

interface EmploymentDetailsProps {
  employee: EmployeeDetail;
}

export const EmploymentDetails: FC<EmploymentDetailsProps> = ({ employee }) => {
  return (
    <Accordion>
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          '& .MuiAccordionSummary-content': {
            alignItems: 'center',
            gap: 1,
          },
        }}
      >
        <WorkIcon color="primary" />
        <Typography variant="h6">Employment Details</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container spacing={2}>
          <Grid size={6}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Typography variant="h4" color="primary" gutterBottom>
                {formatCurrency(employee.payRate)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Per Paycheck
              </Typography>
            </Box>
          </Grid>
          <Grid size={6}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Typography variant="h4" color="primary.dark" gutterBottom>
                {formatPayRate(employee.payRate, employee.paychecksPerYear)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Annual Salary
              </Typography>
            </Box>
          </Grid>
          <Grid size={6}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="secondary.main" gutterBottom>
                {formatCurrency(employee.benefitsCost?.employeeCost)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Base Benefits Cost
              </Typography>
            </Box>
          </Grid>
          <Grid size={6}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="secondary.main" gutterBottom>
                {formatCurrency(employee.benefitsCost?.dependentCosts)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Base Employee Cost
              </Typography>
            </Box>
          </Grid>
        </Grid>
        <Divider sx={{ my: 2 }} />
        <List dense>
          <ListItem>
            <ListItemIcon>
              <CalendarIcon color="action" />
            </ListItemIcon>
            <ListItemText
              primary="Paychecks per Year"
              secondary={employee.paychecksPerYear}
            />
          </ListItem>
          <ListItem>
            <ListItemIcon>
              <CalendarIcon color="action" />
            </ListItemIcon>
            <ListItemText
              primary="Employee Since"
              secondary={new Date(employee.createdDate).toLocaleDateString()}
            />
          </ListItem>
        </List>
      </AccordionDetails>
    </Accordion>
  );
};
