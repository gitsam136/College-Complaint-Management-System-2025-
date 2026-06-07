import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'light';
  });

  const [customColors, setCustomColors] = useState(() => {
    const savedColors = localStorage.getItem('customColors');
    return savedColors ? JSON.parse(savedColors) : {
      primary: '#3b82f6',
      secondary: '#10b981',
      accent: '#f59e0b'
    };
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('customColors', JSON.stringify(customColors));
  }, [customColors]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const updateCustomColor = (colorType, color) => {
    setCustomColors(prev => ({
      ...prev,
      [colorType]: color
    }));
  };

  const resetColors = () => {
    setCustomColors({
      primary: '#3b82f6',
      secondary: '#10b981',
      accent: '#f59e0b'
    });
  };

  const value = {
    theme,
    customColors,
    toggleTheme,
    updateCustomColor,
    resetColors
  };

  return (
    <ThemeContext.Provider value={value}>
      <div className={theme === 'dark' ? 'dark' : ''}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
