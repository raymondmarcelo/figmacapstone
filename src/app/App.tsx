import { useState } from 'react';
import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './components/Login';
import { Signup } from './components/Signup';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { Home } from './pages/Home';
import { StudentDashboard } from './pages/StudentDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { StaffDashboard } from './pages/StaffDashboard';
import { ParentDashboard } from './pages/ParentDashboard';
import { Appointments } from './pages/Appointments';
import { QueueManagement } from './pages/QueueManagement';
import { Reports } from './pages/Reports';
import { Dashboard } from './pages/Dashboard';
import { MyTickets } from './pages/MyTickets';
import { ServiceRequestDetails } from './pages/ServiceRequestDetails';
import { UserSettings } from './pages/UserSettings';
import { AdminPanel } from './pages/AdminPanel';
import { ActivityLogs } from './pages/ActivityLogs';
import { RoleManagement } from './pages/RoleManagement';

export default function App() {
  const [user, setUser] = useState<{ email: string; role: string; name: string; id: string; accessToken: string } | null>(null);
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'signup'>('landing');

  const handleLoginSuccess = (userData: { email: string; role: string; name: string; id: string; accessToken: string }) => {
    setUser(userData);
  };

  const handleSignupSuccess = () => {
    setCurrentView('login');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('landing');
  };

  if (!user) {
    if (currentView === 'signup') {
      return (
        <Signup
          onSignupSuccess={handleSignupSuccess}
          onSwitchToLogin={() => setCurrentView('login')}
          onBackToLanding={() => setCurrentView('landing')}
        />
      );
    }

    if (currentView === 'login') {
      return (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onSwitchToSignup={() => setCurrentView('signup')}
          onBackToLanding={() => setCurrentView('landing')}
        />
      );
    }

    return (
      <LandingPage
        onShowLogin={() => setCurrentView('login')}
        onShowSignup={() => setCurrentView('signup')}
      />
    );
  }

  const isAdmin = user.role === 'admin';
  const isStudent = user.role === 'student';
  const isStaff = user.role === 'staff';
  const isParent = user.role === 'parent';

  // Determine default dashboard based on role
  const getDefaultRoute = () => {
    if (isAdmin) return '/admin-dashboard';
    if (isStudent) return '/student-dashboard';
    if (isStaff) return '/staff-dashboard';
    if (isParent) return '/parent-dashboard';
    return '/admin-dashboard';
  };

  return (
    <MemoryRouter initialEntries={[getDefaultRoute()]} initialIndex={0}>
      <Routes>
        <Route path="/" element={<Layout user={user} onLogout={handleLogout} />}>
          <Route index element={<Navigate to={getDefaultRoute()} replace />} />

          {/* Admin Dashboard */}
          {isAdmin && (
            <Route path="admin-dashboard" element={<AdminDashboard accessToken={user.accessToken} userId={user.id} userName={user.name} userEmail={user.email} />} />
          )}

          {/* Student Routes */}
          {isStudent && (
            <>
              <Route
                path="home"
                element={<Home accessToken={user.accessToken} userId={user.id} userName={user.name} />}
              />
              <Route
                path="student-dashboard"
                element={<StudentDashboard accessToken={user.accessToken} userId={user.id} userName={user.name} userEmail={user.email} />}
              />
            </>
          )}

          {/* Staff Dashboard */}
          {isStaff && (
            <Route
              path="staff-dashboard"
              element={<StaffDashboard userName={user.name} userId={user.id} userEmail={user.email} accessToken={user.accessToken} />}
            />
          )}

          {/* Parent Dashboard */}
          {isParent && (
            <Route
              path="parent-dashboard"
              element={<ParentDashboard userName={user.name} />}
            />
          )}

          {/* Appointments - Accessible to all roles */}
          <Route path="appointments" element={<Appointments accessToken={user.accessToken} userName={user.name} userId={user.id} userRole={user.role} userEmail={user.email} />} />

          {/* Staff and Admin only routes */}
          {(isStaff || isAdmin) && (
            <>
              <Route path="queue-management" element={<QueueManagement accessToken={user.accessToken} userId={user.id} userRole={user.role} userName={user.name} />} />
              <Route path="dashboard" element={<Dashboard accessToken={user.accessToken} userId={user.id} />} />
            </>
          )}

          {/* Admin only routes */}
          {isAdmin && (
            <>
              <Route path="reports" element={<Reports accessToken={user.accessToken} />} />
              <Route path="activity-logs" element={<ActivityLogs userRole={user.role} />} />
              <Route path="admin" element={<AdminPanel accessToken={user.accessToken} />} />
              <Route path="role-management" element={<RoleManagement />} />
            </>
          )}

          {/* Student and Parent routes */}
          {(isStudent || isParent) && (
            <Route path="my-tickets" element={<MyTickets accessToken={user.accessToken} userId={user.id} />} />
          )}

          {/* Ticket details - All authenticated users can view their own tickets */}
          <Route path="ticket/:id" element={<ServiceRequestDetails accessToken={user.accessToken} userId={user.id} isAdmin={isAdmin} isStaff={isStaff} />} />

          {/* Settings - Accessible to all roles */}
          <Route path="settings" element={<UserSettings user={user} />} />

          {/* Catch all - redirect to default route */}
          <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}