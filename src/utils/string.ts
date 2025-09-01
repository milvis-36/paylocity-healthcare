/**
 * Generates initials from first and last name
 * @param firstName - The first name
 * @param lastName - The last name
 * @returns Uppercase initials (e.g., "JD" for "John Doe")
 */
export const getInitials = (firstName: string, lastName: string): string => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};
