import { useState, useEffect } from "react";

const DARK_THEME = "dark-mode";
const LIGHT_THEME = "light-mode";

const getInitialTheme = (): string => {
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme) {
    return savedTheme;
  }
  if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return DARK_THEME;
  }
  return DARK_THEME;
};

export const useTheme = (): [string, () => void] => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme =>
      prevTheme === LIGHT_THEME ? DARK_THEME : LIGHT_THEME
    );
  };

  return [theme, toggleTheme];
};
