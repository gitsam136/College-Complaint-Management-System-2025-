import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, Palette, Settings } from 'lucide-react';
import { SketchPicker } from 'react-color';

const ThemeToggle = () => {
  const { theme, toggleTheme, customColors, updateCustomColor, resetColors } = useTheme();
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [activeColor, setActiveColor] = useState('primary');

  const handleColorChange = (color) => {
    updateCustomColor(activeColor, color.hex);
  };

  return (
    <div className="relative">
      <div className="flex items-center space-x-2">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? (
            <Moon size={20} className="text-gray-700 dark:text-gray-300" />
          ) : (
            <Sun size={20} className="text-gray-700 dark:text-gray-300" />
          )}
        </button>

        {/* Color Customization Button */}
        <button
          onClick={() => setShowColorPicker(!showColorPicker)}
          className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          title="Customize colors"
        >
          <Palette size={20} className="text-gray-700 dark:text-gray-300" />
        </button>
      </div>

      {/* Color Picker Panel */}
      {showColorPicker && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
              Customize Theme
            </h3>
            <button
              onClick={() => setShowColorPicker(false)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>

          {/* Color Selection Buttons */}
          <div className="flex space-x-2 mb-4">
            {Object.entries(customColors).map(([key, color]) => (
              <button
                key={key}
                onClick={() => setActiveColor(key)}
                className={`px-3 py-2 rounded-md text-sm font-medium capitalize transition-colors ${
                  activeColor === key
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          {/* Color Picker */}
          <div className="mb-4">
            <SketchPicker
              color={customColors[activeColor]}
              onChange={handleColorChange}
              disableAlpha
              presetColors={[
                '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
                '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6b7280'
              ]}
            />
          </div>

          {/* Reset Button */}
          <button
            onClick={resetColors}
            className="w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            Reset to Default
          </button>
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;
