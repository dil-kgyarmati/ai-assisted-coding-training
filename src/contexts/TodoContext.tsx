import React, { useState, useEffect } from 'react';
import type { Todo } from '../types/Todo';
import { v4 as uuidv4 } from 'uuid';
import { TodoContext } from './TodoContextType';

export const TodoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [todos, setTodos] = useState<Todo[]>([]);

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

  const editTodo = (id: string, updates: Partial<Todo>) => {
    setTodos(todos.map(todo => (todo.id === id ? { ...todo, ...updates } : todo)));
  };

  const toggleTodoCompletion = (id: string) => {
    setTodos(todos.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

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

  return (
    <TodoContext.Provider value={{ todos, addTodo, editTodo, toggleTodoCompletion, deleteTodo }}>
      {children}
    </TodoContext.Provider>
  );
};

// No re-exports to avoid react-refresh/only-export-components error
