export type SetupWizardState = {
  ok?: boolean;
  errors?: Record<string, string>;
};

export type StepAction = 'Next' | 'Previous' | 'Submit';

export type StepDef = {
  label: string;
  description?: string;
  component: React.ReactNode;
  actions: StepAction[];
};
