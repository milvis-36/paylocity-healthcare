import { Alert, Zoom } from '@mui/material';

import { FC, useEffect, useState } from 'react';

export type SetupAlertProps = {
  delayMs?: number;
};

export const SetupAlert: FC<SetupAlertProps> = (props) => {
  const { delayMs = 3000 } = props;

  const [open, setOpen] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setOpen(false);
    }, delayMs);
  }, [delayMs]);

  return (
    <Zoom in={open}>
      <Alert
        severity="warning"
        sx={{
          m: 2,
          p: 2,
        }}
      >
        This is the setup page. Please click the button below to setup the
        database.
      </Alert>
    </Zoom>
  );
};
