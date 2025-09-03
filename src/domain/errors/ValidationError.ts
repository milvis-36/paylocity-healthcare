export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field?: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class EmailValidationError extends ValidationError {
  constructor(email: string) {
    super(`Invalid email format: ${email}`, 'email', 'INVALID_EMAIL');
    this.name = 'EmailValidationError';
  }
}
