import { DependentDetail } from '@/domain/viewmodels';
import {
  Cancel as CancelIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  ExpandMore as ExpandMoreIcon,
  People as PeopleIcon,
  PersonAdd as PersonAddIcon,
  Person as PersonIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { FC, useState } from 'react';

interface DependentsSectionProps {
  isEditingDependents: boolean;
  editableDependents: DependentDetail[] | undefined;
  dependentsAccordionExpanded: boolean;
  isSaving: boolean;
  onDependentsAccordionChange: (expanded: boolean) => void;
  onStartEditing: () => void;
  onSaveDependents: () => void;
  onCancelEditing: () => void;
  onAddDependent: (dependent: { firstName: string; lastName: string }) => void;
  onRemoveDependent: (dependent: DependentDetail) => void;
}

export const DependentsSection: FC<DependentsSectionProps> = ({
  isEditingDependents,
  editableDependents,
  dependentsAccordionExpanded,
  isSaving,
  onDependentsAccordionChange,
  onStartEditing,
  onSaveDependents,
  onCancelEditing,
  onAddDependent,
  onRemoveDependent,
}) => {
  const [newDependent, setNewDependent] = useState({
    firstName: '',
    lastName: '',
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [dependentToDelete, setDependentToDelete] =
    useState<DependentDetail | null>(null);

  const handleAddDependent = () => {
    if (newDependent.firstName.trim() && newDependent.lastName.trim()) {
      onAddDependent(newDependent);
      setNewDependent({
        firstName: '',
        lastName: '',
      });
    }
  };

  const handleDeleteClick = (dependent: DependentDetail) => {
    setDependentToDelete(dependent);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (dependentToDelete) {
      onRemoveDependent(dependentToDelete);
      setDeleteDialogOpen(false);
      setDependentToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDependentToDelete(null);
  };
  return (
    <Accordion
      expanded={dependentsAccordionExpanded}
      onChange={(_, expanded) => onDependentsAccordionChange(expanded)}
    >
      <AccordionSummary
        component="div"
        expandIcon={<ExpandMoreIcon />}
        sx={{
          '& .MuiAccordionSummary-content': {
            alignItems: 'center',
            gap: 1,
          },
        }}
      >
        <PeopleIcon color="secondary" />
        <Typography variant="h6">
          Dependents ({editableDependents?.length})
        </Typography>

        {!isEditingDependents ? (
          <IconButton
            onClick={(e) => {
              e.stopPropagation();
              onStartEditing();
            }}
            sx={{
              ml: 'auto',
              mr: 1,
              color: 'primary.main',
              '&:hover': {
                color: 'primary.contrastText',
                bgcolor: 'primary.light',
              },
            }}
            title="Edit Dependents"
          >
            <EditIcon />
          </IconButton>
        ) : (
          <Box sx={{ ml: 'auto', mr: 1, display: 'flex', gap: 1 }}>
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                onSaveDependents();
              }}
              disabled={isSaving}
              sx={{
                color: 'success.main',
                '&:hover': {
                  color: 'success.contrastText',
                  bgcolor: 'success.light',
                },
              }}
              title="Save Changes"
            >
              {isSaving ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <SaveIcon />
              )}
            </IconButton>
            <IconButton
              disabled={isSaving}
              onClick={(e) => {
                e.stopPropagation();
                onCancelEditing();
              }}
              sx={{
                color: 'error.main',
                '&:hover': {
                  color: 'error.contrastText',
                  bgcolor: 'error.light',
                },
              }}
              title="Cancel Changes"
            >
              <CancelIcon />
            </IconButton>
          </Box>
        )}
      </AccordionSummary>
      <AccordionDetails sx={{ flex: 1, p: 0 }}>
        {isEditingDependents ? (
          <Box sx={{ p: 2 }}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Edit Dependents
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  alignItems: 'end',
                  flexWrap: 'wrap',
                  maxWidth: '600px',
                }}
              >
                <Box sx={{ flex: '1 1 200px', minWidth: '120px' }}>
                  <TextField
                    autoComplete="off"
                    fullWidth
                    label="First Name"
                    value={newDependent.firstName}
                    onChange={(e) =>
                      setNewDependent({
                        ...newDependent,
                        firstName: e.target.value,
                      })
                    }
                    size="small"
                  />
                </Box>
                <Box sx={{ flex: '1 1 200px', minWidth: '120px' }}>
                  <TextField
                    autoComplete="off"
                    fullWidth
                    label="Last Name"
                    value={newDependent.lastName}
                    onChange={(e) =>
                      setNewDependent({
                        ...newDependent,
                        lastName: e.target.value,
                      })
                    }
                    size="small"
                  />
                </Box>
                <Box sx={{ flex: '0 0 auto', minWidth: '120px' }}>
                  <Button
                    variant="contained"
                    onClick={handleAddDependent}
                    disabled={
                      !newDependent.firstName.trim() ||
                      !newDependent.lastName.trim()
                    }
                    startIcon={<PersonAddIcon />}
                    size="small"
                    fullWidth
                  >
                    Add Dependent
                  </Button>
                </Box>
              </Box>
            </Box>

            {editableDependents?.length === 0 ? (
              <Typography
                color="text.secondary"
                sx={{ textAlign: 'center', py: 4 }}
              >
                No dependents added yet. Click &quot;Add Dependent&quot; to add
                family members.
              </Typography>
            ) : (
              <>
                {/* Desktop Table View */}
                <TableContainer
                  component={Paper}
                  variant="outlined"
                  sx={{ display: { xs: 'none', md: 'block' } }}
                >
                  <Table size="small">
                    <caption>
                      List of employee dependents with edit and delete actions
                    </caption>
                    <TableHead>
                      <TableRow>
                        <TableCell
                          scope="col"
                          sx={{ fontWeight: 'bold', width: '60px' }}
                        >
                          #
                        </TableCell>
                        <TableCell scope="col" sx={{ fontWeight: 'bold' }}>
                          First Name
                        </TableCell>
                        <TableCell scope="col" sx={{ fontWeight: 'bold' }}>
                          Last Name
                        </TableCell>
                        <TableCell
                          scope="col"
                          sx={{ fontWeight: 'bold', width: '60px' }}
                        >
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {editableDependents?.map((dependent) => (
                        <TableRow key={dependent.id} hover>
                          <TableCell>
                            {dependent.isNew ? (
                              <PersonAddIcon color="success" />
                            ) : (
                              <PersonIcon />
                            )}
                          </TableCell>
                          <TableCell>{dependent.firstName}</TableCell>
                          <TableCell>{dependent.lastName}</TableCell>
                          <TableCell>
                            <IconButton
                              onClick={() => handleDeleteClick(dependent)}
                              color="error"
                              size="small"
                              title="Remove dependent"
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Mobile Card View */}
                <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                  {editableDependents?.map((dependent, index) => (
                    <Paper
                      key={dependent.id}
                      variant="outlined"
                      sx={{
                        p: 2,
                        mb: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                      }}
                    >
                      <Typography
                        variant="body2"
                        fontWeight="medium"
                        sx={{ minWidth: '24px' }}
                      >
                        {index + 1}.
                      </Typography>
                      <Box
                        sx={{
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1,
                        }}
                      >
                        {dependent.firstName}
                        {dependent.lastName}
                      </Box>
                      <IconButton
                        onClick={() => handleDeleteClick(dependent)}
                        color="error"
                        size="small"
                        title="Remove dependent"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Paper>
                  ))}
                </Box>
              </>
            )}
          </Box>
        ) : // Static Dependents Display
        editableDependents?.length && editableDependents.length > 0 ? (
          <Grid container spacing={2} sx={{ p: 2 }}>
            {editableDependents?.map((dependent: DependentDetail) => (
              <Grid key={dependent.id} size={4}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    p: 2,
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                    bgcolor: 'background.paper',
                    height: '100%',
                    minHeight: 140,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 48,
                      height: 48,
                      bgcolor: 'secondary.light',
                      // color: 'secondary.contrastText',
                      color: 'primary.main',
                      mb: 1,
                    }}
                  >
                    <PersonIcon />
                  </Avatar>
                  <Typography variant="body2" fontWeight="medium" gutterBottom>
                    {dependent.firstName} {dependent.lastName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Added: {new Date(dependent.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: 'center', py: 2 }}
          >
            No dependents registered
          </Typography>
        )}
      </AccordionDetails>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">Remove Dependent</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to remove{' '}
            <strong>
              {dependentToDelete?.firstName} {dependentToDelete?.lastName}
            </strong>{' '}
            from the dependents list? This action can undone by the cancel
            button.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} color="primary">
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </Accordion>
  );
};
