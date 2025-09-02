'use client';

import { EmployeeInfo } from '@/domain/viewmodels';
import { formatCurrency, formatPayRate, getInitials } from '@/utils';
import {
  ArrowForward as ArrowForwardIcon,
  Email as EmailIcon,
  HealthAndSafety as HealthIcon,
  AttachMoney as MoneyIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  Grid,
  Typography,
} from '@mui/material';
import { FC } from 'react';

interface EmployeeCardProps {
  employee: EmployeeInfo;
  onClick: (employeeId: EmployeeInfo['id']) => void;
}

export const EmployeeCard: FC<EmployeeCardProps> = (props) => {
  const { employee, onClick } = props;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 8,
        },
      }}
    >
      <CardActionArea
        onClick={() => onClick(employee.id)}
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
        }}
      >
        <CardContent sx={{ flex: 1, p: 3 }}>
          {/* Header with Avatar and Name */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar
              sx={{
                width: 56,
                height: 56,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                fontSize: '1.5rem',
                fontWeight: 'bold',
                mr: 1,
              }}
            >
              {getInitials(employee.firstName, employee.lastName)}
            </Avatar>
            <Box sx={{ flex: 1, overflow: 'hidden' }}>
              <Typography variant="h6" component="h2" gutterBottom>
                {employee.firstName} {employee.lastName}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,

                  '&:hover': {
                    color: 'primary.main',
                    textDecoration: 'underline',
                  },
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = `mailto:${employee.email}`;
                }}
              >
                <EmailIcon
                  sx={{
                    fontSize: 16,
                    cursor: 'pointer',
                  }}
                />
                <Box
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={employee.email}
                >
                  {employee.email}
                </Box>
              </Typography>
            </Box>
          </Box>

          {/* Employee Details Grid */}
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <MoneyIcon sx={{ fontSize: 20, color: 'primary.main' }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Annual Salary
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {formatPayRate(employee.payRate, employee.paychecksPerYear)}
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid size={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PeopleIcon sx={{ fontSize: 20, color: 'secondary.main' }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Dependents
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {employee.dependentsCount}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>

          {/* Benefits Cost */}
          {!!employee.totalBenefitsCost && (
            <Box sx={{ mb: 2 }}>
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}
              >
                <HealthIcon sx={{ fontSize: 20, color: 'success.main' }} />
                <Typography variant="caption" color="text.secondary">
                  Annual Insurance Cost
                </Typography>
              </Box>
              <Typography variant="h6" color="success.main" fontWeight="bold">
                {formatCurrency(employee.totalBenefitsCost)}
              </Typography>
            </Box>
          )}
        </CardContent>

        {/* Footer with Arrow */}
        <CardActions sx={{ p: 2, pt: 0 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              color: 'primary.main',
            }}
          >
            <Typography variant="body2" fontWeight="medium">
              View Details
            </Typography>
            <ArrowForwardIcon sx={{ fontSize: 18 }} />
          </Box>
        </CardActions>
      </CardActionArea>
    </Card>
  );
};
