# AIADT-108 – Add Due Date field to todos

## Context

**Original Request**: Add Due Date field to todos
**Jira Ticket**: [AIADT-108](https://diligentbrands.atlassian.net/browse/AIADT-108)

**Business Value**: Allow users to set and view deadlines for tasks, enabling better prioritization and time-management.

**Current State**:

- React + TypeScript + Vite application
- MUI components for UI
- Todo context with basic CRUD operations
- No session storage implementation yet (AIADT-10 is in progress)
- No date picker dependencies installed

**Key Requirements**:

- Add optional due date field to Todo data model
- Implement date picker in create/edit modal
- Display due date in todo list with visual differentiation for overdue items
- Basic validation for invalid dates
- Conditional persistence (only if session storage is available)
- Maintain backward compatibility with existing todos

**Technical Constraints**:

- Use @mui/x-date-pickers with AdapterDateFns
- Store dates as ISO 8601 strings
- Client local timezone handling
- Graceful handling of missing/malformed dates

## Task List

### Task 1: Install Required Dependencies

**Status**: TODO
**Depends On**: None
**Description**:
Install the required MUI date picker dependencies and date-fns library.

**Code Snippets**:

```bash
npm install @mui/x-date-pickers date-fns
```

**Verification**:

- Dependencies are added to package.json
- No TypeScript errors in the project
- All existing tests still pass

### Task 2: Update Todo Data Model

**Status**: TODO
**Depends On**: None
**Description**:
Add optional dueDate field to the Todo interface and update related type definitions.

**Code Snippets**:

```typescript
// src/types/Todo.ts
export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  dueDate?: string; // ISO 8601 format
}
```

**Verification**:

- Todo interface includes dueDate field
- TypeScript compilation succeeds
- No breaking changes to existing code

### Task 3: Update TodoContext Interface

**Status**: TODO
**Depends On**: [2]
**Description**:
Update the TodoContextType interface to support due date in addTodo and editTodo methods.

**Code Snippets**:

```typescript
// src/contexts/TodoContextType.ts
export interface TodoContextType {
  todos: Todo[];
  addTodo: (title: string, description: string, dueDate?: string) => void;
  editTodo: (id: string, updates: Partial<Todo>) => void;
  toggleTodoCompletion: (id: string) => void;
  deleteTodo: (id: string) => void;
}
```

**Verification**:

- TodoContextType interface updated
- TypeScript compilation succeeds
- No breaking changes to existing usage

### Task 4: Update TodoContext Implementation

**Status**: TODO
**Depends On**: [3]
**Description**:
Update the TodoProvider implementation to handle due dates in addTodo method and add validation for due dates.

**Code Snippets**:

```typescript
// src/contexts/TodoContext.tsx
const addTodo = (title: string, description: string, dueDate?: string) => {
  // Validate due date if provided
  if (dueDate && !isValidDate(dueDate)) {
    console.warn('Invalid due date provided:', dueDate);
    return;
  }

  const newTodo: Todo = {
    id: uuidv4(),
    title,
    description,
    completed: false,
    createdAt: new Date(),
    dueDate: dueDate || undefined,
  };
  setTodos([...todos, newTodo]);
};

// Helper function for date validation
const isValidDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime()) && dateString === date.toISOString();
};
```

**Verification**:

- addTodo method accepts optional dueDate parameter
- Date validation works correctly
- Invalid dates are rejected gracefully
- Existing functionality remains unchanged

### Task 5: Add LocalizationProvider to App

**Status**: TODO
**Depends On**: [1]
**Description**:
Wrap the app with LocalizationProvider to enable MUI date picker functionality.

**Code Snippets**:

```typescript
// src/main.tsx
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <App />
    </LocalizationProvider>
  </StrictMode>
);
```

**Verification**:

- App renders without errors
- LocalizationProvider is properly configured
- Date picker components can be used

### Task 6: Update TodoModal Component

**Status**: TODO
**Depends On**: [1, 2, 3, 4, 5]
**Description**:
Add date picker to the TodoModal component for both create and edit modes, including form validation.

**Code Snippets**:

```typescript
// src/components/TodoModal/TodoModal.tsx
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { format, isValid } from 'date-fns';

interface TodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  initialValues?: {
    id: string;
    title: string;
    description: string;
    completed: boolean;
    dueDate?: string;
  };
}

// Add state for due date
const [dueDate, setDueDate] = useState<Date | null>(null);
const [dueDateError, setDueDateError] = useState('');

// Add due date field to form
<DatePicker
  label="Due Date (Optional)"
  value={dueDate}
  onChange={(newValue) => {
    setDueDate(newValue);
    setDueDateError('');
  }}
  slotProps={{
    textField: {
      fullWidth: true,
      error: !!dueDateError,
      helperText: dueDateError,
      inputProps: {
        'data-testid': 'due-date-input',
      } as React.InputHTMLAttributes<HTMLInputElement>
    }
  }}
/>
```

**Verification**:

- Date picker appears in both create and edit modes
- Form validation works for invalid dates
- Due date is properly passed to addTodo/editTodo methods
- Existing form functionality remains unchanged

### Task 7: Update TodoItem Component

**Status**: TODO
**Depends On**: [2]
**Description**:
Display due date in todo items with visual differentiation for overdue items.

**Code Snippets**:

```typescript
// src/components/TodoList/TodoItem.tsx
import { format, isAfter, isToday, isTomorrow } from 'date-fns';
import { Chip } from '@mui/material';

// Helper function to determine if todo is overdue
const isOverdue = (dueDate: string): boolean => {
  const due = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return isAfter(today, due) && !isToday(due);
};

// Add due date display in ListItemText secondary
{/* ... existing code ... */}
{todo.dueDate && (
  <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
    <Typography variant="caption" color="text.secondary">
      Due: {format(new Date(todo.dueDate), 'PP')}
    </Typography>
    {isOverdue(todo.dueDate) && (
      <Chip
        label="Overdue"
        size="small"
        color="error"
        variant="outlined"
        sx={{ fontSize: '0.7rem' }}
      />
    )}
  </Box>
)}
```

**Verification**:

- Due dates display correctly in todo items
- Overdue items show visual indicator
- Date formatting is consistent
- Existing todo display functionality remains unchanged

### Task 8: Add Date Validation Utilities

**Status**: TODO
**Depends On**: [2]
**Description**:
Create utility functions for date validation and formatting to ensure consistency across the application.

**Code Snippets**:

```typescript
// src/utils/dateUtils.ts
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
```

**Verification**:

- Date validation functions work correctly
- Date formatting is consistent
- Edge cases are handled gracefully
- Functions are properly exported and importable

### Task 9: Update Unit Tests

**Status**: TODO
**Depends On**: [2, 4, 6, 7, 8]
**Description**:
Update existing unit tests and add new tests for due date functionality.

**Code Snippets**:

```typescript
// src/__tests__/TodoContext.test.tsx
// Add tests for due date functionality
test('addTodo with valid due date', () => {
  const { result } = renderHook(() => useTodo());
  const validDate = new Date().toISOString();

  act(() => {
    result.current.addTodo('Test Todo', 'Description', validDate);
  });

  expect(result.current.todos[0].dueDate).toBe(validDate);
});

test('addTodo with invalid due date is rejected', () => {
  const { result } = renderHook(() => useTodo());
  const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

  act(() => {
    result.current.addTodo('Test Todo', 'Description', 'invalid-date');
  });

  expect(result.current.todos).toHaveLength(0);
  expect(consoleSpy).toHaveBeenCalledWith('Invalid due date provided:', 'invalid-date');

  consoleSpy.mockRestore();
});
```

**Verification**:

- All existing tests pass
- New tests cover due date functionality
- Test coverage is maintained or improved
- Edge cases are properly tested

### Task 10: Add Conditional Session Storage Support

**Status**: TODO
**Depends On**: [2, 4]
**Description**:
Add conditional support for persisting due dates to session storage if it's available (checking for AIADT-10 implementation).

**Code Snippets**:

```typescript
// src/contexts/TodoContext.tsx
// Add session storage support if available
useEffect(() => {
  // Check if session storage utilities are available
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const stored = sessionStorage.getItem('todos');
      if (stored) {
        const parsedTodos = JSON.parse(stored);
        // Validate and set todos, including dueDate field
        if (Array.isArray(parsedTodos)) {
          const validTodos = parsedTodos.filter(
            todo => todo.id && todo.title && typeof todo.completed === 'boolean'
          );
          setTodos(validTodos);
        }
      }
    } catch (error) {
      console.warn('Failed to load todos from session storage:', error);
    }
  }
}, []);

useEffect(() => {
  // Persist todos to session storage if available
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      sessionStorage.setItem('todos', JSON.stringify(todos));
    } catch (error) {
      console.warn('Failed to save todos to session storage:', error);
    }
  }
}, [todos]);
```

**Verification**:

- Due dates persist to session storage when available
- Graceful fallback when session storage is not available
- No errors when session storage is unavailable
- Existing todos without due dates continue to work

### Task 11: Update TodoModal Tests

**Status**: TODO
**Depends On**: [6]
**Description**:
Add unit tests for the updated TodoModal component including date picker functionality.

**Code Snippets**:

```typescript
// src/__tests__/TodoModal.test.tsx
// Add tests for date picker functionality
test('renders date picker in create mode', () => {
  render(
    <TodoModal
      isOpen={true}
      onClose={jest.fn()}
      mode="create"
    />
  );

  expect(screen.getByTestId('due-date-input')).toBeInTheDocument();
});

test('renders date picker in edit mode with existing due date', () => {
  const todo = {
    id: '1',
    title: 'Test Todo',
    description: 'Description',
    completed: false,
    dueDate: new Date().toISOString(),
  };

  render(
    <TodoModal
      isOpen={true}
      onClose={jest.fn()}
      mode="edit"
      initialValues={todo}
    />
  );

  expect(screen.getByTestId('due-date-input')).toBeInTheDocument();
});
```

**Verification**:

- Date picker renders correctly in both modes
- Form submission includes due date
- Validation works for invalid dates
- Existing modal functionality remains unchanged

### Task 12: Update TodoItem Tests

**Status**: TODO
**Depends On**: [7]
**Description**:
Add unit tests for the updated TodoItem component including due date display and overdue indicators.

**Code Snippets**:

```typescript
// src/__tests__/TodoItem.test.tsx
// Add tests for due date display
test('displays due date when present', () => {
  const todo = {
    id: '1',
    title: 'Test Todo',
    description: 'Description',
    completed: false,
    createdAt: new Date(),
    dueDate: new Date().toISOString(),
  };

  render(<TodoItem todo={todo} onEditClick={jest.fn()} />);

  expect(screen.getByText(/Due:/)).toBeInTheDocument();
});

test('shows overdue indicator for overdue todos', () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const todo = {
    id: '1',
    title: 'Test Todo',
    description: 'Description',
    completed: false,
    createdAt: new Date(),
    dueDate: yesterday.toISOString(),
  };

  render(<TodoItem todo={todo} onEditClick={jest.fn()} />);

  expect(screen.getByText('Overdue')).toBeInTheDocument();
});
```

**Verification**:

- Due dates display correctly
- Overdue indicators show for past due items
- Date formatting is consistent
- Existing todo item functionality remains unchanged

## Execution Guide

1. Pick the next task that is not in progress and has all dependencies marked as DONE.
   If multiple tasks are eligible, pick the first one in the list.

2. Execute the selected task:
   a. Set status to IN-PROGRESS
   b. Follow the task description
   c. Complete verification steps
   d. Set status to DONE when verified successfully

3. Continue to the next eligible task until all tasks are completed.

## Acceptance Criteria Mapping

- ✅ **User can optionally pick a due date when creating a todo** → Task 6
- ✅ **Existing todos without due date remain unaffected** → Task 2, 4
- ✅ **Editing a todo shows current due date and allows change or removal** → Task 6
- ✅ **Due date shows in todo item list** → Task 7
- ✅ **Validation prevents submission of clearly invalid dates** → Task 4, 6, 8
- ✅ **If persistence already implemented, data persists after page refresh** → Task 10
- ✅ **Legacy stored data without dueDate still loads** → Task 10
- ✅ **All unit tests pass and coverage ≥ existing baseline** → Task 9, 11, 12

## Risk Mitigation

- **Date validation**: Comprehensive validation prevents invalid dates from being stored
- **Backward compatibility**: Optional dueDate field ensures existing todos continue to work
- **Session storage**: Conditional implementation prevents errors when storage is unavailable
- **Type safety**: TypeScript ensures type safety throughout the implementation
- **Testing**: Comprehensive test coverage ensures functionality works as expected

## Rollback Plan

If issues arise during implementation:

1. Revert changes to Todo interface (remove dueDate field)
2. Revert TodoContext changes
3. Remove date picker from TodoModal
4. Remove due date display from TodoItem
5. Remove date utility functions
6. Revert test changes

The application will return to its original state without due date functionality.
