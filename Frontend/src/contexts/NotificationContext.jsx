import React, { createContext, useState } from 'react';
import { Snackbar, Alert } from '@mui/material';

export const NotificationContext = createContext({ show: () => {} });

export const NotificationProvider = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState({ message: '', severity: 'info' });

  const show = (message, severity = 'info') => {
    setOptions({ message, severity });
    setOpen(true);
  };

  return (
    <NotificationContext.Provider value={{ show }}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => setOpen(false)} severity={options.severity} sx={{ width: '100%' }}>
          {options.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
