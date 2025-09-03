'use client';

import { BenefitCost } from '@/domain/entities';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { FC } from 'react';

interface BenefitCostsTableProps {
  benefitCosts: BenefitCost[];
  isLoading: boolean;
  error: Error | null;
}

export const BenefitCostsTable: FC<BenefitCostsTableProps> = ({
  benefitCosts,
  isLoading,
  error,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box sx={{ p: 2 }}>
      <TableContainer component={Paper} variant="outlined">
        <Table size={isMobile ? 'small' : 'medium'}>
          <TableHead>
            <TableRow>
              <TableCell>Employee Cost</TableCell>
              <TableCell>Dependent Cost</TableCell>
              <TableCell>Currency</TableCell>
              {!isMobile && <TableCell>Valid From</TableCell>}
              {!isMobile && <TableCell>Valid To</TableCell>}
              {!isMobile && <TableCell>Created</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={isMobile ? 3 : 6} align="center">
                  <Typography variant="body2">Loading...</Typography>
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={isMobile ? 3 : 6} align="center">
                  <Typography variant="body2" color="error">
                    Error loading benefit costs
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              benefitCosts
                .sort(
                  (a, b) =>
                    new Date(b.validFrom).getTime() -
                    new Date(a.validFrom).getTime(),
                )
                .map((benefitCost, index) => (
                  <TableRow
                    sx={
                      index > 0
                        ? {
                            backgroundColor: 'grey.200',
                            textDecoration: 'line-through',
                          }
                        : {
                            backgroundColor: 'primary.main',
                            color: 'primary.contrastText',
                          }
                    }
                    key={benefitCost.id}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                        {benefitCost.employeeCost}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                        {benefitCost.dependentCost}
                      </Typography>
                    </TableCell>
                    <TableCell>{benefitCost.currency}</TableCell>
                    {!isMobile && (
                      <TableCell>
                        {new Date(benefitCost.validFrom).toLocaleDateString()}
                      </TableCell>
                    )}
                    {!isMobile && (
                      <TableCell>
                        {benefitCost.validTo
                          ? new Date(benefitCost.validTo).toLocaleDateString()
                          : 'Unlimited'}
                      </TableCell>
                    )}
                    {!isMobile && (
                      <TableCell>
                        {'createdDate' in benefitCost
                          ? new Date(
                              benefitCost.createdDate,
                            ).toLocaleDateString()
                          : 'N/A'}
                      </TableCell>
                    )}
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
