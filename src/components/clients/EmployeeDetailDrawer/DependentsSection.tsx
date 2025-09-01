'use client';

import { Relationship } from '@/domain/entities/Dependent';
import { EmployeeDetail } from '@/domain/viewmodels';
import {
  Add as AddIcon,
  Cancel as CancelIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  ExpandMore as ExpandMoreIcon,
  People as PeopleIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { FC } from 'react';

interface EditableDependent {
  id: string;
  firstName: string;
  lastName: string;
  relationship: Relationship;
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
  const getRelationshipColor = (relationship: string) => {
    switch (relationship) {
      case 'spouse':
        return 'primary';
      case 'child':
        return 'secondary';
      default:
        return 'default';
    }
  };

  const getRelationshipIcon = (relationship: string) => {
    switch (relationship) {
      case 'spouse':
        return '💕';
      case 'child':
        return '👶';
      default:
        return '👤';
    }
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
              editableDependents.map((dependent, index) => (
                <Card key={dependent.id} sx={{ mb: 2 }}>
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        mb: 2,
                      }}
                    >
                      <Typography variant="subtitle1">
                        Dependent {index + 1}
                        {dependent.isNew && (
                          <Chip
                            label="New"
                            size="small"
                            color="success"
                            sx={{ ml: 1 }}
                          />
                        )}
                      </Typography>
                      <IconButton
                        onClick={() => onRemoveDependent(index)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid size={6}>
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
                        />
                      </Grid>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Last Name"
                          value={dependent.lastName}
                          onChange={(e) =>
                            onUpdateDependent(index, 'lastName', e.target.value)
                          }
                          required
                          size="small"
                        />
                      </Grid>
                      <Grid size={12}>
                        <FormControl fullWidth size="small">
                          <InputLabel>Relationship</InputLabel>
                          <Select
                            value={dependent.relationship}
                            label="Relationship"
                            onChange={(e) =>
                              onUpdateDependent(
                                index,
                                'relationship',
                                e.target.value as Relationship,
                              )
                            }
                          >
                            <MenuItem value="spouse">Spouse</MenuItem>
                            <MenuItem value="child">Child</MenuItem>
                            <MenuItem value="other">Other</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))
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
                        bgcolor: 'secondary.main',
                        mb: 1,
                      }}
                    >
                      {getRelationshipIcon(dependent.relationship)}
                    </Avatar>
                    <Typography
                      variant="body2"
                      fontWeight="medium"
                      gutterBottom
                    >
                      {dependent.firstName} {dependent.lastName}
                    </Typography>
                    <Chip
                      label={dependent.relationship}
                      size="small"
                      color={
                        getRelationshipColor(dependent.relationship) as
                          | 'primary'
                          | 'secondary'
                          | 'default'
                      }
                      variant="outlined"
                      sx={{ mb: 1 }}
                    />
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
