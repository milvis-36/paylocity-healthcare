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
      <a
        href="#main"
        style={{
          position: 'absolute',
          top: '-40px',
          left: '6px',
          background: '#000',
          color: '#fff',
          padding: '8px',
          textDecoration: 'none',
          zIndex: 10000,
          borderRadius: '4px',
        }}
      >
        Skip to content
      </a>
      <AppBar
        component="header"
        variant="elevation"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
        }}
        role="banner"
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Paylocity Benefits Calculator
          </Typography>
          <TopNavigation settingsRoute={settingsRoute} />
        </Toolbar>
      </AppBar>
      <Stack direction="row" sx={{ flex: 1 }}>
        <Container
          maxWidth="xl"
          component="main"
          sx={{ flex: 1 }}
          id="main"
          role="main"
          aria-label="Main content"
        >
          {children}
        </Container>
      </Stack>
    </Stack>
  );
};
