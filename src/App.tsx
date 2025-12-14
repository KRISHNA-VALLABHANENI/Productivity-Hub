import TodoList from './components/TodoList';
import HabitTracker from './components/HabitTracker';
import FocusTimer from './components/FocusTimer';
import { Target } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Target className="w-10 h-10 text-blue-500" />
            <h1 className="text-4xl font-bold text-gray-800">Productivity Hub</h1>
          </div>
          <p className="text-gray-600">Stay focused, build habits, and get things done</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-[400px]">
              <TodoList />
            </div>
            <div className="h-[400px]">
              <HabitTracker />
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="h-full min-h-[500px] lg:sticky lg:top-8">
              <FocusTimer />
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>All data is stored locally in your browser</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
