export class DateTimeService {
  /**
   * Get current date and time
   */
  getNow(): { nowDate: Date; nowIso: string; nowTimestamp: number } {
    const now = new Date();
    return {
      nowDate: now,
      nowIso: now.toISOString(),
      nowTimestamp: now.getTime(),
    };
  }

  /**
   * Check if a date is in the past
   */
  isPast(date: Date | string): boolean {
    const targetDate = typeof date === 'string' ? new Date(date) : date;
    return targetDate < this.getNow().nowDate;
  }

  /**
   * Check if a date is in the future
   */
  isFuture(date: Date | string): boolean {
    const targetDate = typeof date === 'string' ? new Date(date) : date;
    return targetDate > this.getNow().nowDate;
  }

  /**
   * Check if a date range is currently active
   */
  isActive(validFrom: Date | string, validTo?: Date | string | null): boolean {
    const from =
      typeof validFrom === 'string' ? new Date(validFrom) : validFrom;
    const to = validTo
      ? typeof validTo === 'string'
        ? new Date(validTo)
        : validTo
      : null;
    const now = this.getNow().nowDate;

    return now >= from && (!to || now <= to);
  }
}

export const dateTimeService = new DateTimeService();
