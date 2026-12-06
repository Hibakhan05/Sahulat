import { Component } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AdminRegisterPage, LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import LandingPage from './pages/LandingPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import {
  BookingDetailPage,
  BookingsPage,
  ReceiptPage,
  ServicesPage,
  WalletPage
} from './pages/CustomerPages.jsx';
import {
  AdminBookingsPage,
  AdminDashboardPage,
  AdminProvidersPage,
  AdminUsersPage
} from './pages/AdminPages.jsx';
import { JobDetailPage, JobsPage, ProviderApplyPage } from './pages/ProviderPages.jsx';

function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.2em] text-sage">404 · Not found</p>
        <h1 className="mt-3 text-3xl font-semibold text-ivory">This page wandered off.</h1>
        <a className="mt-5 inline-block text-sm text-sage" href="/">Return home</a>
      </div>
    </div>
  );
}

class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="grid min-h-screen place-items-center px-4">
          <div className="max-w-xl border-t border-danger/40 py-6 text-center">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-danger">Application error</p>
            <h1 className="mt-3 text-2xl font-semibold text-ivory">Sahulat couldn’t load this page.</h1>
            <p role="alert" className="mt-3 break-words text-sm text-muted">{this.state.error.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-sage px-4 py-2.5 text-sm font-semibold text-onAccent"
            >
              Reload app
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/register-admin" element={<AdminRegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/services" element={<ProtectedRoute roles={['customer']}><ServicesPage /></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute roles={['customer']}><BookingsPage /></ProtectedRoute>} />
            <Route path="/bookings/:id" element={<ProtectedRoute roles={['customer']}><BookingDetailPage /></ProtectedRoute>} />
            <Route path="/bookings/:id/receipt" element={<ProtectedRoute roles={['customer', 'admin']}><ReceiptPage /></ProtectedRoute>} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/provider/apply" element={<ProtectedRoute roles={['provider']}><ProviderApplyPage /></ProtectedRoute>} />
            <Route path="/jobs" element={<ProtectedRoute roles={['provider']}><JobsPage /></ProtectedRoute>} />
            <Route path="/jobs/:id" element={<ProtectedRoute roles={['provider']}><JobDetailPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin/providers" element={<ProtectedRoute roles={['admin']}><AdminProvidersPage /></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute roles={['admin']}><AdminBookingsPage /></ProtectedRoute>} />
          </Route>
        </Route>
        <Route path="/app" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppErrorBoundary>
  );
}
