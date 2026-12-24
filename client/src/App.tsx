import type { ReactNode } from 'react';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { ConsentScreen } from './components/ConsentScreen';
import { Layout } from './components/Layout';
import { usePrivacy } from './context/PrivacyContext';
import { ReadAnnouncementsProvider } from './context/ReadAnnouncementsContext';
import { useProfile } from './context/ProfileContext';
import { useSettings } from './context/SettingsContext';
import { About } from './screens/About';
import { AnnouncementsScreen } from './screens/Announcements';
import { CalendarPage } from './screens/Calendar';
import { Chat } from './screens/Chat';
import { CourseDetailScreen } from './screens/CourseDetail';
import { Dashboard } from './screens/Dashboard';
import { Home } from './screens/Home';
import { CoursesScreen, EventsScreen, RulesScreen } from './screens/InfoScreens';
import { Login } from './screens/Login';
import { PrivacyPolicy } from './screens/PrivacyPolicy';
import { Settings } from './screens/Settings';
import { StudyMode } from './screens/StudyMode';
import { Welcome } from './screens/Welcome';

// Sends first-time users through onboarding, then login.
function RequireProfile({ children }: { children: ReactNode }) {
  const { onboarded, profile } = useProfile();
  if (!onboarded) return <Navigate to="/welcome" replace />;
  if (!profile) return <Navigate to="/login" replace />;
  return children;
}

// These two can be read before agreeing to anything.
const OPEN_PATHS = ['/about', '/privacy'];

// First launch: the consent and guidelines step comes before any other screen.
function ConsentGate({ children }: { children: ReactNode }) {
  const { t } = useSettings();
  const { state, loading } = usePrivacy();
  const { pathname } = useLocation();
  if (OPEN_PATHS.includes(pathname)) return children;
  if (loading) {
    return (
      <p role="status" className="p-6">
        {t('consent.loading')}
      </p>
    );
  }
  // With the server unreachable there is nothing to agree to yet; chat and study ask again.
  if (!state?.needsConsent) return children;
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <ConsentScreen />
    </main>
  );
}

// The full menu once the student is set up; otherwise just the page with a way back.
function InfoLayout() {
  const { t } = useSettings();
  const { onboarded, profile } = useProfile();
  const { state } = usePrivacy();
  if (onboarded && profile && !state?.needsConsent) {
    return (
      <ReadAnnouncementsProvider>
        <Layout />
      </ReadAnnouncementsProvider>
    );
  }
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-2 p-4 md:p-8">
      <Link to="/" className="flex min-h-11 items-center self-start font-semibold text-primary underline">
        {t('common.back')}
      </Link>
      <Outlet />
    </main>
  );
}

function NotFound() {
  const { t } = useSettings();
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">{t('notFound.title')}</h1>
      <Link to="/" className="underline">
        {t('notFound.home')}
      </Link>
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ConsentGate>
        <Routes>
          <Route element={<InfoLayout />}>
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
          </Route>
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <RequireProfile>
                <ReadAnnouncementsProvider>
                  <Layout />
                </ReadAnnouncementsProvider>
              </RequireProfile>
            }
          >
            <Route path="/" element={<Home />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/courses" element={<CoursesScreen />} />
            <Route path="/courses/:id" element={<CourseDetailScreen />} />
            <Route path="/events" element={<EventsScreen />} />
            <Route path="/rules" element={<RulesScreen />} />
            <Route path="/study" element={<StudyMode />} />
            <Route path="/announcements" element={<AnnouncementsScreen />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ConsentGate>
    </BrowserRouter>
  );
}
