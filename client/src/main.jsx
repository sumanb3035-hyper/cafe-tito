import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { StoreProvider } from './context/Store';
import './index.css';
createRoot(document.getElementById('root')).render(
  <BrowserRouter><StoreProvider><App /><Toaster position="top-center" /></StoreProvider></BrowserRouter>);
