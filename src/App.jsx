import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
const LandingPage = lazy(() => import('./pages/LandingPage').then((page) => ({ default: page.LandingPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((page) => ({ default: page.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((page) => ({ default: page.RegisterPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((page) => ({ default: page.DashboardPage })));
const ChatPage = lazy(() => import('./pages/ChatPage').then((page) => ({ default: page.ChatPage })));
const UploadPage = lazy(() => import('./pages/UploadPage').then((page) => ({ default: page.UploadPage })));
const RightsAwarenessPage = lazy(() => import('./pages/RightsAwarenessPage').then((page) => ({ default: page.RightsAwarenessPage })));
const MyCasesPage = lazy(() => import('./pages/MyCasesPage').then((page) => ({ default: page.MyCasesPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((page) => ({ default: page.SettingsPage })));
const LegalDictionary = lazy(() => import('./pages/LegalDictionary').then((page) => ({ default: page.LegalDictionary })));
const FindLawyer = lazy(() => import('./pages/FindLawyer').then((page) => ({ default: page.FindLawyer })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function RequireAuth() {
  const location = useLocation();
  return localStorage.getItem('token') ? <Outlet /> :
    <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <div>
        <Suspense fallback={<div role="status" className="flex min-h-screen items-center justify-center text-muted-foreground">Loading NyaySetu…</div>}>
        <Routes>
          {/* Landing page keeps the Navbar for public browsing */}
          <Route path="/" element={<><Navbar /><LandingPage /></>} />

          {/* 🟢 FIXED: Removed <Navbar /> from these routes to stop the "Double Logo" and overlapping error */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Logged-in pages: These use the Sidebar internally, so no Navbar here either */}
          <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/rights" element={<RightsAwarenessPage />} />
          <Route path="/dictionary" element={<LegalDictionary />} />
          <Route path="/cases" element={<MyCasesPage />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* Specialist Lawyer Directory path */}
          <Route path="/find-lawyer" element={<FindLawyer />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </div>
    </Router>
  );
}

export default App;