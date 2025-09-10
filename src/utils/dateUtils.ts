import { format, isValid, parseISO } from 'date-fns';

export const isValidISODate = (dateString: string): boolean => {
  try {
    const date = parseISO(dateString);
    return isValid(date) && dateString === date.toISOString();
  } catch {
    return false;
  }
};

export const formatDueDate = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return isValid(date) ? format(date, 'PP') : 'Invalid Date';
  } catch {
    return 'Invalid Date';
  }
};

export const isOverdue = (dueDate: string): boolean => {
  try {
    const due = parseISO(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return isValid(due) && due < today;
  } catch {
    return false;
  }
};
