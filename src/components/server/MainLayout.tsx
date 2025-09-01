import { AppBar, Container, Stack, Toolbar, Typography } from '@mui/material';
import { FC, PropsWithChildren } from 'react';
import { TopNavigation, TopNavigationProps } from '../clients';

export type MainLayoutProps = PropsWithChildren<TopNavigationProps>;

export const MainLayout: FC<MainLayoutProps> = (props) => {
  const { children, settingsRoute } = props;

  return (
    <Stack
      sx={{ width: '100%', height: '100%', bgcolor: 'background.default' }}
    >
      <AppBar
        variant="elevation"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
        }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Paylocity Benefits Calculator
          </Typography>
          <TopNavigation settingsRoute={settingsRoute} />
        </Toolbar>
      </AppBar>
      <Stack direction="row" sx={{ flex: 1 }}>
        <Container maxWidth="xl" component="main" sx={{ flex: 1 }}>
          {children}
        </Container>
      </Stack>
    </Stack>
  );
};
