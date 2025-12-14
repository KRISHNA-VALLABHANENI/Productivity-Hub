import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { Habit } from '../types';
import { storage } from '../utils/storage';

const COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899',
];

export default function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    setHabits(storage.getHabits());
  }, []);

  useEffect(() => {
    storage.saveHabits(habits);
  }, [habits]);

  const addHabit = () => {
    if (newHabitName.trim()) {
      const habit: Habit = {
        id: Date.now().toString(),
        name: newHabitName.trim(),
        color: selectedColor,
        completedDates: [],
        createdAt: Date.now(),
      };
      setHabits([...habits, habit]);
      setNewHabitName('');
      setSelectedColor(COLORS[0]);
      setShowAddForm(false);
    }
  };

  const toggleHabitToday = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setHabits(habits.map(habit => {
      if (habit.id === habitId) {
        const isCompleted = habit.completedDates.includes(today);
        return {
          ...habit,
          completedDates: isCompleted
            ? habit.completedDates.filter(date => date !== today)
            : [...habit.completedDates, today],
        };
      }
      return habit;
    }));
  };

  const deleteHabit = (habitId: string) => {
    setHabits(habits.filter(habit => habit.id !== habitId));
  };

  const isCompletedToday = (habit: Habit): boolean => {
    const today = new Date().toISOString().split('T')[0];
    return habit.completedDates.includes(today);
  };

  const getStreak = (habit: Habit): number => {
    let streak = 0;
    const sortedDates = [...habit.completedDates].sort().reverse();
    const today = new Date();

    for (let i = 0; i < sortedDates.length; i++) {
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      const expectedDateStr = expectedDate.toISOString().split('T')[0];

      if (sortedDates[i] === expectedDateStr) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Habits</h2>
        <p className="text-sm text-gray-500">Track your daily habits</p>
      </div>

      {!showAddForm ? (
        <button
          onClick={() => setShowAddForm(true)}
          className="mb-4 w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add New Habit
        </button>
      ) : (
        <div className="mb-4 p-4 bg-gray-50 rounded-xl space-y-3">
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="Habit name..."
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
          <div className="flex gap-2">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`w-8 h-8 rounded-full transition-transform ${
                  selectedColor === color ? 'scale-110 ring-2 ring-offset-2 ring-gray-400' : ''
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={addHabit}
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewHabitName('');
              }}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-3">
        {habits.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p>No habits yet. Start tracking one!</p>
          </div>
        ) : (
          habits.map((habit) => {
            const completed = isCompletedToday(habit);
            const streak = getStreak(habit);

            return (
              <div
                key={habit.id}
                className="group p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleHabitToday(habit.id)}
                    className="flex-shrink-0"
                  >
                    {completed ? (
                      <CheckCircle2
                        className="w-7 h-7"
                        style={{ color: habit.color }}
                      />
                    ) : (
                      <Circle
                        className="w-7 h-7 text-gray-300 hover:text-gray-400"
                      />
                    )}
                  </button>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{habit.name}</h3>
                    {streak > 0 && (
                      <p className="text-xs text-gray-500">
                        {streak} day streak
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-600 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
