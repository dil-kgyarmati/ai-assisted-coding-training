import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoProvider } from '../contexts/TodoContext';
import { useTodo } from '../hooks/useTodo';
import { vi, beforeEach } from 'vitest';
// import { act } from 'react-dom/test-utils';

// Mock sessionStorage
const mockSessionStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'sessionStorage', {
  value: mockSessionStorage,
  writable: true,
});

beforeEach(() => {
  vi.clearAllMocks();
  mockSessionStorage.getItem.mockReturnValue(null);
});

const TestComponent = () => {
  const { todos, addTodo, toggleTodoCompletion, deleteTodo } = useTodo();

  return (
    <div>
      <button data-testid="add-todo" onClick={() => addTodo('Test Todo', 'Test Description')}>
        Add Todo
      </button>
      <div data-testid="todo-count">{todos.length}</div>
      {todos.map(todo => (
        <div key={todo.id} data-testid={`todo-item-${todo.id}`}>
          <span data-testid={`todo-title-${todo.id}`}>{todo.title}</span>
          <span data-testid={`todo-desc-${todo.id}`}>{todo.description}</span>
          <span data-testid={`todo-completed-${todo.id}`}>
            {todo.completed ? 'Completed' : 'Not completed'}
          </span>
          <button data-testid={`toggle-${todo.id}`} onClick={() => toggleTodoCompletion(todo.id)}>
            Toggle
          </button>
          <button data-testid={`delete-${todo.id}`} onClick={() => deleteTodo(todo.id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

describe('TodoContext', () => {
  it('provides empty todos array initially', () => {
    render(
      <TodoProvider>
        <TestComponent />
      </TodoProvider>
    );

    expect(screen.getByTestId('todo-count').textContent).toBe('0');
  });

  it('can add a new todo', async () => {
    const user = userEvent.setup();

    render(
      <TodoProvider>
        <TestComponent />
      </TodoProvider>
    );

    await user.click(screen.getByTestId('add-todo'));

    expect(screen.getByTestId('todo-count').textContent).toBe('1');
    expect(screen.getByText('Test Todo')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('can toggle todo completion status', async () => {
    const user = userEvent.setup();

    render(
      <TodoProvider>
        <TestComponent />
      </TodoProvider>
    );

    await user.click(screen.getByTestId('add-todo'));

    const todoId =
      screen.getByTestId('todo-count').textContent === '1'
        ? screen
            .getByText('Test Todo')
            .closest('[data-testid^="todo-item-"]')
            ?.getAttribute('data-testid')
            ?.replace('todo-item-', '')
        : '';

    expect(screen.getByTestId(`todo-completed-${todoId}`).textContent).toBe('Not completed');

    await user.click(screen.getByTestId(`toggle-${todoId}`));

    expect(screen.getByTestId(`todo-completed-${todoId}`).textContent).toBe('Completed');
  });

  it('can delete a todo', async () => {
    const user = userEvent.setup();

    render(
      <TodoProvider>
        <TestComponent />
      </TodoProvider>
    );

    await user.click(screen.getByTestId('add-todo'));

    expect(screen.getByTestId('todo-count').textContent).toBe('1');

    const todoId =
      screen.getByTestId('todo-count').textContent === '1'
        ? screen
            .getByText('Test Todo')
            .closest('[data-testid^="todo-item-"]')
            ?.getAttribute('data-testid')
            ?.replace('todo-item-', '')
        : '';

    await user.click(screen.getByTestId(`delete-${todoId}`));

    expect(screen.getByTestId('todo-count').textContent).toBe('0');
  });

  it('can add a todo with due date', async () => {
    const user = userEvent.setup();
    const TestComponentWithDueDate = () => {
      const { todos, addTodo } = useTodo();

      return (
        <div>
          <button
            data-testid="add-todo-with-due-date"
            onClick={() => addTodo('Test Todo', 'Test Description', '2023-12-25T10:00:00.000Z')}
          >
            Add Todo with Due Date
          </button>
          <div data-testid="todo-count">{todos.length}</div>
          {todos.map(todo => (
            <div key={todo.id} data-testid={`todo-item-${todo.id}`}>
              <span data-testid={`todo-title-${todo.id}`}>{todo.title}</span>
              <span data-testid={`todo-desc-${todo.id}`}>{todo.description}</span>
              <span data-testid={`todo-due-date-${todo.id}`}>{todo.dueDate || 'No due date'}</span>
            </div>
          ))}
        </div>
      );
    };

    render(
      <TodoProvider>
        <TestComponentWithDueDate />
      </TodoProvider>
    );

    await user.click(screen.getByTestId('add-todo-with-due-date'));

    expect(screen.getByTestId('todo-count').textContent).toBe('1');

    const todoId =
      screen
        .getByText('Test Todo')
        .closest('[data-testid^="todo-item-"]')
        ?.getAttribute('data-testid')
        ?.replace('todo-item-', '') || '';

    expect(screen.getByTestId(`todo-due-date-${todoId}`).textContent).toBe(
      '2023-12-25T10:00:00.000Z'
    );
  });

  it('rejects invalid due dates', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const TestComponentWithInvalidDueDate = () => {
      const { todos, addTodo } = useTodo();

      return (
        <div>
          <button
            data-testid="add-todo-with-invalid-due-date"
            onClick={() => addTodo('Test Todo', 'Test Description', 'invalid-date')}
          >
            Add Todo with Invalid Due Date
          </button>
          <div data-testid="todo-count">{todos.length}</div>
        </div>
      );
    };

    render(
      <TodoProvider>
        <TestComponentWithInvalidDueDate />
      </TodoProvider>
    );

    await user.click(screen.getByTestId('add-todo-with-invalid-due-date'));

    expect(screen.getByTestId('todo-count').textContent).toBe('0');
    expect(consoleSpy).toHaveBeenCalledWith('Invalid due date provided:', 'invalid-date');

    consoleSpy.mockRestore();
  });
});
