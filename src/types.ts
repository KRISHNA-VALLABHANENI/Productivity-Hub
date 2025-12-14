export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface Habit {
  id: string;
  name: string;
  color: string;
  completedDates: string[];
  createdAt: number;
}

export interface TimerSettings {
  focusDuration: number;
  breakDuration: number;
}
