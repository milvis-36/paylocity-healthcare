'use client';

import {
  Add as AddIcon,
  Edit as EditIcon,
  ToggleOff as ToggleOffIcon,
  ToggleOn as ToggleOnIcon,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState } from 'react';

interface Discount {
  id: string;
  code: string;
  description: string;
  percentage: number;
  active: boolean;
  createdDate: Date;
}

interface BenefitCost {
  id: string;
  amount: number;
  currency: string;
  type: 'employee' | 'dependent';
  validFrom: Date;
  validTo?: Date;
  createdDate: Date;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function SettingsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  const [discounts, setDiscounts] = useState<Discount[]>([
    {
      id: '1',
      code: 'NAME_STARTS_WITH_A',
      description: '10% discount for names starting with A',
      percentage: 10,
      active: true,
      createdDate: new Date('2024-01-01'),
    },
  ]);

  const [benefitCosts, setBenefitCosts] = useState<BenefitCost[]>([
    {
      id: '1',
      amount: 1000,
      currency: 'USD',
      type: 'employee',
      validFrom: new Date('2024-01-01'),
      validTo: undefined,
      createdDate: new Date('2024-01-01'),
    },
    {
      id: '2',
      amount: 500,
      currency: 'USD',
      type: 'dependent',
      validFrom: new Date('2024-01-01'),
      validTo: undefined,
      createdDate: new Date('2024-01-01'),
    },
  ]);

  const [newBenefitCost, setNewBenefitCost] = useState({
    amount: 0,
    currency: 'USD',
    type: 'employee' as 'employee' | 'dependent',
  });

  const [activeTab, setActiveTab] = useState(0);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const addBenefitCost = () => {
    if (!newBenefitCost.amount) return;

    const today = new Date();

    // End the current version of the same type
    const updatedBenefitCosts = benefitCosts.map((bc) => {
      if (bc.type === newBenefitCost.type && !bc.validTo) {
        return {
          ...bc,
          validTo: today, // End today
        };
      }
      return bc;
    });

    // Create new version
    const benefitCost: BenefitCost = {
      id: Math.random().toString(36).substr(2, 9),
      amount: newBenefitCost.amount,
      currency: newBenefitCost.currency,
      type: newBenefitCost.type,
      validFrom: today, // Start today
      validTo: undefined, // No end date
      createdDate: new Date(),
    };

    setBenefitCosts([...updatedBenefitCosts, benefitCost]);
    setNewBenefitCost({
      amount: 0,
      currency: 'USD',
      type: 'employee',
    });
  };

  const toggleDiscountActive = (id: string) => {
    setDiscounts(
      discounts.map((d) => (d.id === id ? { ...d, active: !d.active } : d)),
    );
  };

  const deleteDiscount = (id: string) => {
    setDiscounts(discounts.filter((d) => d.id !== id));
  };

  const deleteBenefitCost = (id: string) => {
    setBenefitCosts(benefitCosts.filter((b) => b.id !== id));
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
        }}
      >
        <Typography variant="h4" component="h1">
          Settings
        </Typography>
        {activeTab === 0 && (
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => setShowAddDialog(true)}
            sx={{ minWidth: 120 }}
          >
            Update Benefit Cost
          </Button>
        )}
      </Box>

      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="settings tabs"
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons={isMobile ? 'auto' : false}
        >
          <Tab label="Benefit Costs" />
          <Tab label="Discounts" />
        </Tabs>

        <TabPanel value={activeTab} index={0}>
          <Box sx={{ p: 2 }}>
            <TableContainer component={Paper} variant="outlined">
              <Table size={isMobile ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Currency</TableCell>
                    {!isMobile && <TableCell>Valid From</TableCell>}
                    {!isMobile && <TableCell>Valid To</TableCell>}
                    {!isMobile && <TableCell>Created</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {benefitCosts
                    .sort(
                      (a, b) => b.validFrom.getTime() - a.validFrom.getTime(),
                    )
                    .map((benefitCost) => (
                      <TableRow key={benefitCost.id}>
                        <TableCell>
                          <Chip
                            label={
                              benefitCost.type === 'employee'
                                ? 'Employee'
                                : 'Dependent'
                            }
                            color={
                              benefitCost.type === 'employee'
                                ? 'primary'
                                : 'secondary'
                            }
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 'medium' }}
                          >
                            {benefitCost.amount}
                          </Typography>
                        </TableCell>
                        <TableCell>{benefitCost.currency}</TableCell>
                        {!isMobile && (
                          <TableCell>
                            {benefitCost.validFrom.toLocaleDateString()}
                          </TableCell>
                        )}
                        {!isMobile && (
                          <TableCell>
                            {benefitCost.validTo
                              ? benefitCost.validTo.toLocaleDateString()
                              : 'Unlimited'}
                          </TableCell>
                        )}
                        {!isMobile && (
                          <TableCell>
                            {benefitCost.createdDate.toLocaleDateString()}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <Box sx={{ p: 2 }}>
            <TableContainer component={Paper} variant="outlined">
              <Table size={isMobile ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell>Code</TableCell>
                    {!isMobile && <TableCell>Description</TableCell>}
                    <TableCell>Percentage</TableCell>
                    <TableCell>Status</TableCell>
                    {!isMobile && <TableCell>Created</TableCell>}
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {discounts.map((discount) => (
                    <TableRow key={discount.id}>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 'medium' }}
                        >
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
                          <Chip
                            label={`${discount.percentage}%`}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => {
                                // TODO: Implement edit discount
                              }}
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
                          <Tooltip
                            title={discount.active ? 'Disable' : 'Enable'}
                          >
                            <IconButton
                              size="small"
                              onClick={() => toggleDiscountActive(discount.id)}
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
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </TabPanel>
      </Paper>

      {/* Add Dialog */}
      <Dialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        maxWidth="md"
        fullWidth
      >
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
              id="amount"
              label="Amount"
              type="number"
              inputProps={{ min: 0 }}
              value={newBenefitCost.amount}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setNewBenefitCost({
                  ...newBenefitCost,
                  amount: Number(e.target.value),
                })
              }
              fullWidth
              size="small"
            />
            <TextField
              id="currency"
              label="Currency"
              value={newBenefitCost.currency}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setNewBenefitCost({
                  ...newBenefitCost,
                  currency: e.target.value,
                })
              }
              fullWidth
              size="small"
            />
            <FormControl fullWidth size="small">
              <InputLabel id="type-label">Type</InputLabel>
              <Select
                labelId="type-label"
                id="type"
                value={newBenefitCost.type}
                label="Type"
                onChange={(e) =>
                  setNewBenefitCost({
                    ...newBenefitCost,
                    type: e.target.value as 'employee' | 'dependent',
                  })
                }
              >
                <MenuItem value="employee">Employee</MenuItem>
                <MenuItem value="dependent">Dependent</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              addBenefitCost();
              setShowAddDialog(false);
            }}
            startIcon={<AddIcon />}
          >
            Update Benefit Cost
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
