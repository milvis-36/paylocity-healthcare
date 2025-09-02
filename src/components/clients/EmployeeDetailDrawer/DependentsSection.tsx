import {
  Add as AddIcon,
  Cancel as CancelIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  ExpandMore as ExpandMoreIcon,
  People as PeopleIcon,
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
import { FC } from 'react';
import { EmployeeDetail } from '../../../domain/viewmodels';

interface EditableDependent {
  id: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  isNew?: boolean;
}

interface DependentsSectionProps {
  employee: EmployeeDetail;
  isEditingDependents: boolean;
  editableDependents: EditableDependent[];
  hasChanges: boolean;
  dependentsAccordionExpanded: boolean;
  onDependentsAccordionChange: (expanded: boolean) => void;
  onStartEditing: () => void;
  onSaveDependents: () => void;
  onCancelEditing: () => void;
  onAddDependent: () => void;
  onRemoveDependent: (index: number) => void;
  onUpdateDependent: (
    index: number,
    field: keyof EditableDependent,
    value: string,
  ) => void;
}

export const DependentsSection: FC<DependentsSectionProps> = ({
  employee,
  isEditingDependents,
  editableDependents,
  hasChanges,
  dependentsAccordionExpanded,
  onDependentsAccordionChange,
  onStartEditing,
  onSaveDependents,
  onCancelEditing,
  onAddDependent,
  onRemoveDependent,
  onUpdateDependent,
}) => {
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
          Dependents (
          {isEditingDependents
            ? editableDependents.length
            : employee.dependents.length}
          )
        </Typography>

        {/* Edit/Save/Cancel Buttons */}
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
              disabled={!hasChanges}
              sx={{
                color: 'success.main',
                '&:hover': {
                  color: 'success.contrastText',
                  bgcolor: 'success.light',
                },
              }}
              title="Save Changes"
            >
              <SaveIcon />
            </IconButton>
            <IconButton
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
          // Editable Dependents Form
          <Box sx={{ p: 2 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Typography variant="subtitle1">Edit Dependents</Typography>
              <Button
                startIcon={<AddIcon />}
                onClick={onAddDependent}
                variant="outlined"
                size="small"
              >
                Add Dependent
              </Button>
            </Box>

            {editableDependents.length === 0 ? (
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
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold', width: '60px' }}>
                          #
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>
                          First Name
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>
                          Last Name
                        </TableCell>
                        <TableCell sx={{ fontWeight: 'bold', width: '60px' }}>
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {editableDependents.map((dependent, index) => (
                        <TableRow key={dependent.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="medium">
                              {index + 1}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <TextField
                              fullWidth
                              value={dependent.firstName}
                              onChange={(e) =>
                                onUpdateDependent(
                                  index,
                                  'firstName',
                                  e.target.value,
                                )
                              }
                              required
                              size="small"
                              variant="outlined"
                              placeholder="Enter first name"
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              fullWidth
                              value={dependent.lastName}
                              onChange={(e) =>
                                onUpdateDependent(
                                  index,
                                  'lastName',
                                  e.target.value,
                                )
                              }
                              required
                              size="small"
                              variant="outlined"
                              placeholder="Enter last name"
                            />
                          </TableCell>
                          <TableCell>
                            <IconButton
                              onClick={() => onRemoveDependent(index)}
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
                  {editableDependents.map((dependent, index) => (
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
                        <TextField
                          fullWidth
                          label="First Name"
                          value={dependent.firstName}
                          onChange={(e) =>
                            onUpdateDependent(
                              index,
                              'firstName',
                              e.target.value,
                            )
                          }
                          required
                          size="small"
                          variant="outlined"
                        />
                        <TextField
                          fullWidth
                          label="Last Name"
                          value={dependent.lastName}
                          onChange={(e) =>
                            onUpdateDependent(index, 'lastName', e.target.value)
                          }
                          required
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      <IconButton
                        onClick={() => onRemoveDependent(index)}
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
        employee.dependents.length > 0 ? (
          <Grid container spacing={2} sx={{ p: 2 }}>
            {employee.dependents.map(
              (dependent: EmployeeDetail['dependents'][0]) => (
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
                    <Typography
                      variant="body2"
                      fontWeight="medium"
                      gutterBottom
                    >
                      {dependent.firstName} {dependent.lastName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Added:{' '}
                      {new Date(dependent.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Grid>
              ),
            )}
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
    </Accordion>
  );
};
