import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { registerSW } from './registerSW'

createRoot(document.getElementById("root")!).render(<App />);

// Register the service worker to enable PWA installation.
registerSW();
