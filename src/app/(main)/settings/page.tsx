'use client';

import {
  BenefitCostDialog,
  BenefitCostsTable,
  DiscountsTable,
} from '@/components/clients';
import {
  useBenefitCostsQuery,
  useDiscountsQuery,
  useUpdateDiscountMutation,
} from '@/hooks';
import { Edit as EditIcon } from '@mui/icons-material';
import {
  Box,
  Button,
  Paper,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { FC, useState } from 'react';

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

const SettingsPage: FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Query hooks
  const {
    data: benefitCosts = [],
    isLoading: benefitCostsLoading,
    error: benefitCostsError,
  } = useBenefitCostsQuery();

  const {
    data: discounts = [],
    isLoading: discountsLoading,
    error: discountsError,
  } = useDiscountsQuery();

  const updateDiscountMutation = useUpdateDiscountMutation();

  const [activeTab, setActiveTab] = useState(0);
  const [showAddDialog, setShowAddDialog] = useState(false);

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
          <BenefitCostsTable
            benefitCosts={benefitCosts}
            isLoading={benefitCostsLoading}
            error={benefitCostsError}
          />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <DiscountsTable
            discounts={discounts}
            onUpdate={async (discount) => {
              await updateDiscountMutation.mutateAsync({
                id: discount.id,
                active: discount.active,
                percentage: discount.percentage,
              });
            }}
            isLoading={discountsLoading}
            error={discountsError}
          />
        </TabPanel>
      </Paper>

      {showAddDialog && (
        <BenefitCostDialog
          open={showAddDialog}
          onClose={() => setShowAddDialog(false)}
          benefitCosts={benefitCosts?.[0]}
        />
      )}
    </Box>
  );
};

export default SettingsPage;
