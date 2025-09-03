'use client';

import { Discount } from '@/domain/entities';
import {
  Edit as EditIcon,
  ToggleOff as ToggleOffIcon,
  ToggleOn as ToggleOnIcon,
} from '@mui/icons-material';
import {
  Box,
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { FC, useState } from 'react';

interface DiscountsTableProps {
  discounts: Discount[];
  isLoading: boolean;
  error: Error | null;
  onUpdate: (discount: Discount) => void;
}

export const DiscountsTable: FC<DiscountsTableProps> = ({
  discounts,
  isLoading,
  error,
  onUpdate,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const handleEditStart = (discount: Discount) => {
    setEditingId(discount.id);
    setEditValue(discount.percentage.toString());
  };

  const handleEditSave = (discount: Discount) => {
    const newPercentage = parseFloat(editValue);
    if (newPercentage >= 0 && newPercentage <= 100) {
      onUpdate({
        ...discount,
        percentage: newPercentage,
      });
      setEditingId(null);
      setEditValue('');
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleKeyPress = (event: React.KeyboardEvent, discount: Discount) => {
    if (event.key === 'Enter') {
      handleEditSave(discount);
    } else if (event.key === 'Escape') {
      handleEditCancel();
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <TableContainer component={Paper} variant="outlined">
        <Table size={isMobile ? 'small' : 'medium'}>
          <caption>
            Discount codes with percentages and status information
          </caption>
          <TableHead>
            <TableRow>
              <TableCell scope="col">Code</TableCell>
              {!isMobile && <TableCell scope="col">Description</TableCell>}
              <TableCell scope="col">Percentage</TableCell>
              <TableCell scope="col">Status</TableCell>
              {!isMobile && <TableCell scope="col">Created</TableCell>}
              <TableCell scope="col">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={isMobile ? 4 : 6} align="center">
                  <Typography variant="body2">Loading...</Typography>
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={isMobile ? 4 : 6} align="center">
                  <Typography variant="body2" color="error">
                    Error loading discounts
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              discounts.map((discount) => (
                <TableRow key={discount.id}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                      {discount.code}
                    </Typography>
                  </TableCell>
                  {!isMobile && (
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 200 }}>
                        {discount.description}
                      </Typography>
                    </TableCell>
                  )}
                  <TableCell>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      {editingId === discount.id ? (
                        <TextField
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => handleKeyPress(e, discount)}
                          onBlur={() => handleEditSave(discount)}
                          type="number"
                          inputProps={{
                            min: 0,
                            max: 100,
                            step: 0.1,
                          }}
                          size="small"
                          sx={{ width: 80 }}
                          autoFocus
                        />
                      ) : (
                        <Chip
                          label={`${discount.percentage}%`}
                          size="small"
                          color="primary"
                          variant="outlined"
                          onClick={() => handleEditStart(discount)}
                          sx={{ cursor: 'pointer' }}
                        />
                      )}
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleEditStart(discount)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={discount.active ? 'Active' : 'Inactive'}
                      color={discount.active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  {!isMobile && (
                    <TableCell>
                      {discount.createdDate.toLocaleDateString()}
                    </TableCell>
                  )}
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title={discount.active ? 'Disable' : 'Enable'}>
                        <IconButton
                          size="small"
                          onClick={() =>
                            onUpdate({
                              ...discount,
                              active: !discount.active,
                            })
                          }
                          color={discount.active ? 'warning' : 'success'}
                        >
                          {discount.active ? (
                            <ToggleOffIcon />
                          ) : (
                            <ToggleOnIcon />
                          )}
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
