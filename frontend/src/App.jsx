import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion';
import Landing from './pages/Landing';
import LoginSignup from './pages/LoginSignup';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import AuthRoute from './components/AuthRoute';
import AnimatedBackground from './components/AnimatedBackground';
import CursorGlow from './components/CursorGlow';
import { pageTransition } from './components/motion';

const ProfileSetup = lazy(() => import('./pages/ProfileSetup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const OpportunityDetail = lazy(() => import('./pages/OpportunityDetail'));
const FiltersSettings = lazy(() => import('./pages/FiltersSettings'));
const AccountSettings = lazy(() => import('./pages/AccountSettings'));
const Notifications = lazy(() => import('./pages/Notifications'));

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', backgroundColor: '#fee2e2', color: '#991b1b', height: '100vh', fontFamily: 'monospace' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Something went terribly wrong!</h1>
          <p style={{ marginTop: '1rem', fontSize: '1.2rem' }}>{this.state.error && this.state.error.toString()}</p>
          <pre style={{ marginTop: '1rem', whiteSpace: 'pre-wrap', backgroundColor: '#fef2f2', padding: '1rem', border: '1px solid #fca5a5' }}>
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="glass-pill px-5 py-2.5 rounded-full text-sm font-semibold text-theme-primary">
        Loading...
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const routes = (
    <Suspense fallback={<RouteFallback />}>
      <Routes location={location}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<LoginSignup />} />

        {/* Protected Routes */}
        <Route element={<AuthRoute />}>
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/opportunity/:id" element={<OpportunityDetail />} />
          <Route path="/filters" element={<FiltersSettings />} />
          <Route path="/settings" element={<AccountSettings />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>
      </Routes>
    </Suspense>
  );

  if (prefersReducedMotion) {
    return routes;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={location.pathname}
        initial={pageTransition.initial}
        animate={pageTransition.animate}
        exit={pageTransition.exit}
      >
        {routes}
      </m.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <LazyMotion features={domAnimation}>
            <AuthProvider>
              <Router>
                <AnimatedBackground />
                <CursorGlow />
                <AnimatedRoutes />
              </Router>
            </AuthProvider>
          </LazyMotion>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
