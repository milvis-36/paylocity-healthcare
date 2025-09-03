import { EmployeeDetail } from '@/domain/viewmodels';
import { useUpdateEmployeeMutation } from '@/hooks';
import { getInitials } from '@/utils';
import {
  Cancel as CancelIcon,
  Check as CheckIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import {
  Avatar,
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import { FC, useState } from 'react';

interface EditableEmployeeNameProps {
  employee: EmployeeDetail;
}

export const EditableEmployeeName: FC<EditableEmployeeNameProps> = ({
  employee,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedFirstName, setEditedFirstName] = useState('');
  const [editedLastName, setEditedLastName] = useState('');

  const updateEmployeeMutation = useUpdateEmployeeMutation(employee.id);

  const startEditingName = () => {
    setEditedFirstName(employee.firstName);
    setEditedLastName(employee.lastName);
    setIsEditingName(true);
  };

  const cancelEditingName = () => {
    setIsEditingName(false);
    setEditedFirstName('');
    setEditedLastName('');
  };

  const saveName = async () => {
    await updateEmployeeMutation.mutateAsync({
      firstName: editedFirstName,
      lastName: editedLastName,
    });
    setIsEditingName(false);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'center', sm: 'flex-start' },
        textAlign: { xs: 'center', sm: 'left' },
        pt: { xs: 6, sm: 0 }, // Add top padding on mobile to avoid button overlap
        mb: 2,
      }}
    >
      <Avatar
        sx={{
          width: { xs: 60, sm: 80 },
          height: { xs: 60, sm: 80 },
          bgcolor: 'primary.contrastText',
          color: 'primary.main',
          fontSize: { xs: '1.5rem', sm: '2rem' },
          fontWeight: 'bold',
          mr: { xs: 0, sm: 3 },
          mb: { xs: 2, sm: 0 },
        }}
      >
        {getInitials(
          isEditingName ? editedFirstName : employee.firstName,
          isEditingName ? editedLastName : employee.lastName,
        )}
      </Avatar>
      <Box>
        {isEditingName ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              mb: 2,
            }}
          >
            <TextField
              value={editedFirstName}
              onChange={(e) => setEditedFirstName(e.target.value)}
              placeholder="First Name"
              size="small"
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  '& fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'white',
                  },
                },
                '& .MuiInputBase-input': {
                  color: 'white',
                  '&::placeholder': {
                    color: 'rgba(255, 255, 255, 0.7)',
                  },
                },
              }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={saveName}
                        disabled={updateEmployeeMutation.isPending}
                        sx={{ color: 'white' }}
                      >
                        <CheckIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={cancelEditingName}
                        sx={{ color: 'white' }}
                      >
                        <CancelIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              value={editedLastName}
              onChange={(e) => setEditedLastName(e.target.value)}
              placeholder="Last Name"
              size="small"
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  '& fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'white',
                  },
                },
                '& .MuiInputBase-input': {
                  color: 'white',
                  '&::placeholder': {
                    color: 'rgba(255, 255, 255, 0.7)',
                  },
                },
              }}
            />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontSize: { xs: '1.5rem', sm: '2.125rem' },
              }}
            >
              {employee.firstName} {employee.lastName}
            </Typography>
            <IconButton
              size="small"
              onClick={startEditingName}
              sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
            >
              <EditIcon />
            </IconButton>
          </Box>
        )}
        <Typography
          variant="body1"
          sx={{
            opacity: 0.9,
            fontSize: { xs: '0.875rem', sm: '1rem' },
            mb: 0.5,
          }}
        >
          {employee.email}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            opacity: 0.7,
            fontSize: { xs: '0.75rem', sm: '0.875rem' },
          }}
        >
          {employee.id}
        </Typography>
      </Box>
    </Box>
  );
};
