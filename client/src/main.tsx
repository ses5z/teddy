import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ChatProvider } from './context/ChatContext';
import { PrivacyProvider } from './context/PrivacyContext';
import { ProfileProvider } from './context/ProfileContext';
import { SettingsProvider } from './context/SettingsContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <ErrorBoundary>
        <ProfileProvider>
          <PrivacyProvider>
            <ChatProvider>
              <App />
            </ChatProvider>
          </PrivacyProvider>
        </ProfileProvider>
      </ErrorBoundary>
    </SettingsProvider>
  </StrictMode>,
);
