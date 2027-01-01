import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { applyBrandTheme, readStoredTheme } from './context/ThemeContext.tsx';
import './index.css';

// Apply saved brand theme before initial render (avoids inline CSP script)
applyBrandTheme(readStoredTheme());

createRoot(document.getElementById('root')!).render(<App />);
