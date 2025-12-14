import { Todo, Habit, TimerSettings } from '../types';

const STORAGE_KEYS = {
  TODOS: 'productivity_todos',
  HABITS: 'productivity_habits',
  TIMER: 'productivity_timer_settings',
};

export const storage = {
  getTodos: (): Todo[] => {
    const data = localStorage.getItem(STORAGE_KEYS.TODOS);
    return data ? JSON.parse(data) : [];
  },

  saveTodos: (todos: Todo[]): void => {
    localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
  },

  getHabits: (): Habit[] => {
    const data = localStorage.getItem(STORAGE_KEYS.HABITS);
    return data ? JSON.parse(data) : [];
  },

  saveHabits: (habits: Habit[]): void => {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
  },

  getTimerSettings: (): TimerSettings => {
    const data = localStorage.getItem(STORAGE_KEYS.TIMER);
    return data ? JSON.parse(data) : { focusDuration: 25, breakDuration: 5 };
  },

  saveTimerSettings: (settings: TimerSettings): void => {
    localStorage.setItem(STORAGE_KEYS.TIMER, JSON.stringify(settings));
  },
};
