import { describe, it, expect } from 'vitest';
import { isValidISODate, formatDueDate, isOverdue } from '../utils/dateUtils';

describe('dateUtils', () => {
  describe('isValidISODate', () => {
    it('returns true for valid ISO date strings', () => {
      const validDate = new Date().toISOString();
      expect(isValidISODate(validDate)).toBe(true);
    });

    it('returns false for invalid date strings', () => {
      expect(isValidISODate('invalid-date')).toBe(false);
      expect(isValidISODate('2023-13-45')).toBe(false);
      expect(isValidISODate('')).toBe(false);
    });

    it('returns false for non-ISO format dates', () => {
      expect(isValidISODate('2023-12-25')).toBe(false); // Missing time
      expect(isValidISODate('12/25/2023')).toBe(false); // Wrong format
    });
  });

  describe('formatDueDate', () => {
    it('formats valid ISO date strings correctly', () => {
      const date = new Date('2023-12-25T10:00:00.000Z');
      const isoString = date.toISOString();
      const formatted = formatDueDate(isoString);
      expect(formatted).toMatch(/Dec 25, 2023/);
    });

    it('returns "Invalid Date" for invalid date strings', () => {
      expect(formatDueDate('invalid-date')).toBe('Invalid Date');
      expect(formatDueDate('')).toBe('Invalid Date');
    });
  });

  describe('isOverdue', () => {
    it('returns true for dates in the past', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isOverdue(yesterday.toISOString())).toBe(true);
    });

    it('returns false for dates in the future', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isOverdue(tomorrow.toISOString())).toBe(false);
    });

    it('returns false for today', () => {
      const today = new Date();
      today.setHours(12, 0, 0, 0); // Set to noon to avoid edge cases
      expect(isOverdue(today.toISOString())).toBe(false);
    });

    it('returns false for invalid date strings', () => {
      expect(isOverdue('invalid-date')).toBe(false);
      expect(isOverdue('')).toBe(false);
    });
  });
});
