import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const initTheme = () => {
  const theme = localStorage.getItem('theme');
  if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  }
};
initTheme();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);