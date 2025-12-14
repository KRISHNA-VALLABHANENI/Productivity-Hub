import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';
import { storage } from '../utils/storage';
import { TimerSettings } from '../types';

type TimerMode = 'focus' | 'break';

export default function FocusTimer() {
  const [settings, setSettings] = useState<TimerSettings>({ focusDuration: 25, breakDuration: 5 });
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(settings.focusDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const savedSettings = storage.getTimerSettings();
    setSettings(savedSettings);
    setTempSettings(savedSettings);
    setTimeLeft(savedSettings.focusDuration * 60);
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            playNotificationSound();
            switchMode();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const playNotificationSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const switchMode = () => {
    const newMode = mode === 'focus' ? 'break' : 'focus';
    setMode(newMode);
    setTimeLeft(newMode === 'focus' ? settings.focusDuration * 60 : settings.breakDuration * 60);
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === 'focus' ? settings.focusDuration * 60 : settings.breakDuration * 60);
  };

  const addTenMinutes = () => {
    setTimeLeft((prev) => prev + 10 * 60);
  };




  const saveSettings = () => {
    setSettings(tempSettings);
    storage.saveTimerSettings(tempSettings);
    setTimeLeft(mode === 'focus' ? tempSettings.focusDuration * 60 : tempSettings.breakDuration * 60);
    setShowSettings(false);
    setIsRunning(false);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = mode === 'focus'
    ? ((settings.focusDuration * 60 - timeLeft) / (settings.focusDuration * 60)) * 100
    : ((settings.breakDuration * 60 - timeLeft) / (settings.breakDuration * 60)) * 100;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Focus Timer</h2>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {showSettings ? (
        <div className="flex-1 flex flex-col justify-center space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Focus Duration (minutes)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={tempSettings.focusDuration}
              onChange={(e) => setTempSettings({ ...tempSettings, focusDuration: parseInt(e.target.value) || 25 })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Break Duration (minutes)
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={tempSettings.breakDuration}
              onChange={(e) => setTempSettings({ ...tempSettings, breakDuration: parseInt(e.target.value) || 5 })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={saveSettings}
              className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors font-medium"
            >
              Save
            </button>
            <button
              onClick={() => {
                setTempSettings(settings);
                setShowSettings(false);
              }}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative w-64 h-64 mb-8">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="#E5E7EB"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke={mode === 'focus' ? '#3B82F6' : '#10B981'}
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 120}`}
                  strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className={`text-6xl font-bold ${mode === 'focus' ? 'text-blue-500' : 'text-green-500'}`}>
                  {formatTime(timeLeft)}
                </div>
                <div className="text-sm text-gray-500 mt-2 uppercase tracking-wide">
                  {mode === 'focus' ? 'Focus Time' : 'Break Time'}
                </div>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <button
                onClick={toggleTimer}
                className={`p-4 rounded-full ${mode === 'focus'
                    ? 'bg-blue-500 hover:bg-blue-600'
                    : 'bg-green-500 hover:bg-green-600'
                  } text-white transition-colors shadow-lg`}
              >
                {isRunning ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
              </button>

              <button
                onClick={resetTimer}
                className="p-4 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 transition-colors"
              >
                <RotateCcw className="w-8 h-8" />
              </button>

              {/* +10 MIN BUTTON (ONLY WHEN RUNNING) */}
              {isRunning && (
                <button
                  onClick={addTenMinutes}
                  className="px-4 py-3 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-semibold transition-colors shadow-md"
                >
                  +10 min
                </button>
              )}
            </div>

          </div>

          <div className="flex gap-2 mt-6">
            <button
              onClick={() => {
                setMode('focus');
                setTimeLeft(settings.focusDuration * 60);
                setIsRunning(false);
              }}
              className={`flex-1 py-3 rounded-xl font-medium transition-colors ${mode === 'focus'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              Focus
            </button>
            <button
              onClick={() => {
                setMode('break');
                setTimeLeft(settings.breakDuration * 60);
                setIsRunning(false);
              }}
              className={`flex-1 py-3 rounded-xl font-medium transition-colors ${mode === 'break'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              Break
            </button>
          </div>
        </>
      )}
    </div>
  );
}
