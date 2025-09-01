import {
  Close as CloseIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { IconButton, Stack, Tooltip } from '@mui/material';
import { Route } from 'next';
import { usePathname, useRouter } from 'next/navigation';
import { FC } from 'react';

export type TopNavigationProps = {
  settingsRoute: string;
};

export const TopNavigation: FC<TopNavigationProps> = (props) => {
  const { settingsRoute } = props;
  const pathname = usePathname();
  const router = useRouter();

  const isSettingsPage = pathname === settingsRoute;

  const handleSettingsClick = () => {
    if (isSettingsPage) {
      router.back();
    } else {
      router.push(settingsRoute as Route);
    }
  };

  return (
    <Stack component="nav" direction="row" spacing={2} alignItems="center">
      <Tooltip title={isSettingsPage ? 'Zpět na seznam' : 'Nastavení'}>
        <IconButton
          color="primary"
          onClick={handleSettingsClick}
          sx={{
            color: isSettingsPage ? 'primary.main' : 'secondary.main',
          }}
        >
          {isSettingsPage ? <CloseIcon /> : <SettingsIcon />}
        </IconButton>
      </Tooltip>
    </Stack>
  );
};
