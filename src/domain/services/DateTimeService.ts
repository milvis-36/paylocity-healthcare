export class DateTimeService {
  /**
   * Get current date and time
   */
  getNow(): Date {
    return new Date();
  }

  /**
   * Get current date and time as ISO string
   */
  getNowISO(): string {
    return this.getNow().toISOString();
  }

  /**
   * Get current date and time as timestamp
   */
  getNowTimestamp(): number {
    return this.getNow().getTime();
  }

  /**
   * Check if a date is in the past
   */
  isPast(date: Date | string): boolean {
    const targetDate = typeof date === 'string' ? new Date(date) : date;
    return targetDate < this.getNow();
  }

  /**
   * Check if a date is in the future
   */
  isFuture(date: Date | string): boolean {
    const targetDate = typeof date === 'string' ? new Date(date) : date;
    return targetDate > this.getNow();
  }

  /**
   * Check if a date range is currently active
   */
  isActive(validFrom: Date | string, validTo?: Date | string | null): boolean {
    const from = typeof validFrom === 'string' ? new Date(validFrom) : validFrom;
    const to = validTo ? (typeof validTo === 'string' ? new Date(validTo) : validTo) : null;
    const now = this.getNow();

    return now >= from && (!to || now <= to);
  }
}
