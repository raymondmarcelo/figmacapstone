import { useState, useEffect } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { LogOut, User, Settings, Shield, Calendar, Users, BarChart3, ListChecks, Bell, FileText, TrendingUp, ChevronDown, Activity, History } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface LayoutProps {
  user: any;
  onLogout: () => void;
}

export function Layout({ user, onLogout }: LayoutProps) {
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showOperationsDropdown, setShowOperationsDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [userName, setUserName] = useState('');
  const [notifications, setNotifications] = useState<any[]>([]);

  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'student';
  const isStaff = user?.role === 'staff';
  const isParent = user?.role === 'parent';

  const isActive = (path: string) => location.pathname === path;

  const isGroupActive = (paths: string[]) => paths.some(p => location.pathname === p);

  // Load user name from localStorage
  useEffect(() => {
    if (user?.id) {
      const savedSettings = localStorage.getItem(`user_settings_${user.id}`);
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        setUserName(settings.name || user?.name || user?.email || 'User');
      } else {
        setUserName(user?.name || user?.email || 'User');
      }
    }
  }, [user?.id, user?.name, user?.email]);

  // Load notifications from localStorage
  useEffect(() => {
    if (user?.id) {
      const savedNotifications = localStorage.getItem(`notifications_${user.id}`);
      if (savedNotifications) {
        setNotifications(JSON.parse(savedNotifications));
      } else {
        setNotifications([]);
      }
    }
  }, [user?.id]);

  // Periodically check for new notifications and updated user settings
  useEffect(() => {
    if (!user?.id) return;

    const intervalId = setInterval(() => {
      // Check notifications
      const savedNotifications = localStorage.getItem(`notifications_${user.id}`);
      if (savedNotifications) {
        setNotifications(JSON.parse(savedNotifications));
      }

      // Check user settings for name updates
      const savedSettings = localStorage.getItem(`user_settings_${user.id}`);
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        if (settings.name && settings.name !== userName) {
          setUserName(settings.name);
        }
      }
    }, 3000); // Check every 3 seconds

    return () => clearInterval(intervalId);
  }, [user?.id, userName]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.notification-dropdown') && !target.closest('.notification-button')) {
        setShowNotifications(false);
      }
      if (!target.closest('.operations-dropdown') && !target.closest('.operations-button')) {
        setShowOperationsDropdown(false);
      }
      if (!target.closest('.profile-dropdown') && !target.closest('.profile-button')) {
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => n.unread).length;

  const markAsRead = (notificationId: string) => {
    const updatedNotifications = notifications.map(n =>
      n.id === notificationId ? { ...n, unread: false } : n
    );
    setNotifications(updatedNotifications);
    localStorage.setItem(`notifications_${user.id}`, JSON.stringify(updatedNotifications));
  };

  const markAllAsRead = () => {
    const updatedNotifications = notifications.map(n => ({ ...n, unread: false }));
    setNotifications(updatedNotifications);
    localStorage.setItem(`notifications_${user.id}`, JSON.stringify(updatedNotifications));
  };

  const isKiosk = user?.email === 'f2f@gmail.com';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-[#8B0000] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3 border-b border-white/20">
            <div className="flex items-center gap-3">
              <ImageWithFallback
                src="https://i.imgur.com/HHuQQ0p.png"
                alt="UST Logo"
                className="h-10 w-auto"
              />
              <div>
                <h1 className="text-xl font-bold leading-tight">TRAIL</h1>
                <p className="text-xs text-white/80">Thomasian Request and Issue Log</p>
              </div>
            </div>
            
            {!isKiosk && (
              <div className="flex items-center gap-4">
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="notification-button relative p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown */}
                  {showNotifications && (
                    <div className="notification-dropdown absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">Notifications</h3>
                          <p className="text-xs text-gray-500">{unreadCount} unread</p>
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-[#8B0000] hover:text-[#A00000] font-medium"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center">
                            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">No notifications yet</p>
                          </div>
                        ) : (
                          notifications.map((notification) => (
                            <div
                              key={notification.id}
                              onClick={() => markAsRead(notification.id)}
                              className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                                notification.unread ? 'bg-blue-50' : ''
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`w-2 h-2 rounded-full mt-2 ${
                                  notification.unread ? 'bg-blue-500' : 'bg-gray-300'
                                }`}></div>
                                <div className="flex-1">
                                  <h4 className="text-sm font-semibold text-gray-900">{notification.title}</h4>
                                  <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                                  <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      {notifications.length > 0 && (
                        <div className="p-3 border-t border-gray-200 text-center">
                          <button className="text-sm text-[#8B0000] hover:text-[#A00000] font-medium">
                            View all notifications
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="profile-button flex items-center gap-2 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                  >
                    <User className="w-5 h-5" />
                    <span className="text-sm font-medium">
                      {userName}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {showProfileDropdown && (
                    <div className="profile-dropdown absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                      <Link
                        to="/settings"
                        className="flex items-center gap-2 px-4 py-3 hover:bg-gray-50 text-gray-700 border-b border-gray-100"
                        onClick={() => setShowProfileDropdown(false)}
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </Link>
                      <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-2 px-4 py-3 hover:bg-gray-50 text-red-600"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isKiosk && (
              <div className="flex items-center gap-4">
                <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold tracking-widest uppercase">
                  KIOSK MODE
                </span>
                <button
                  onClick={onLogout}
                  className="flex items-center gap-2 px-3 py-1 bg-white text-[#8B0000] rounded-lg text-xs font-bold hover:bg-gray-100 transition-colors shadow-sm"
                >
                  <LogOut className="w-3 h-3" />
                  EXIT KIOSK
                </button>
              </div>
            )}
          </div>

          {!isKiosk && isAdmin && (
            <nav className="flex gap-1">
              <Link
                to="/admin-dashboard"
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  isActive('/admin-dashboard')
                    ? 'border-white text-white font-medium'
                    : 'border-transparent text-white/70 hover:text-white hover:border-white/30'
                }`}
              >
                <Shield className="w-4 h-4" />
                Dashboard
              </Link>

              <div className="relative">
                <button
                  onClick={() => setShowOperationsDropdown(!showOperationsDropdown)}
                  className={`operations-button flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    isGroupActive(['/dashboard', '/appointments', '/queue-management', '/activity-logs'])
                      ? 'border-white text-white font-medium'
                      : 'border-transparent text-white/70 hover:text-white hover:border-white/30'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  Operations
                  <ChevronDown className="w-3 h-3" />
                </button>

                {showOperationsDropdown && (
                  <div className="operations-dropdown absolute left-0 mt-0 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 border-b border-gray-100"
                      onClick={() => setShowOperationsDropdown(false)}
                    >
                      <ListChecks className="w-4 h-4" />
                      Service Requests
                    </Link>
                    <Link
                      to="/appointments"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 border-b border-gray-100"
                      onClick={() => setShowOperationsDropdown(false)}
                    >
                      <Calendar className="w-4 h-4" />
                      Appointments
                    </Link>
                    <Link
                      to="/queue-management"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 border-b border-gray-100"
                      onClick={() => setShowOperationsDropdown(false)}
                    >
                      <Users className="w-4 h-4" />
                      Queue Monitoring
                    </Link>
                    <Link
                      to="/activity-logs"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 border-b border-gray-100"
                      onClick={() => setShowOperationsDropdown(false)}
                    >
                      <History className="w-4 h-4 text-[#8B0000]" />
                      Activity History
                    </Link>
                    <Link
                      to="/role-management"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700"
                      onClick={() => setShowOperationsDropdown(false)}
                    >
                      <Shield className="w-4 h-4 text-[#8B0000]" />
                      Role Management
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to="/reports"
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  isActive('/reports')
                    ? 'border-white text-white font-medium'
                    : 'border-transparent text-white/70 hover:text-white hover:border-white/30'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </Link>
            </nav>
          )}

          {!isKiosk && isStaff && (
            <nav className="flex gap-1">
              <Link
                to="/staff-dashboard"
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  isActive('/staff-dashboard')
                    ? 'border-white text-white font-medium'
                    : 'border-transparent text-white/70 hover:text-white hover:border-white/30'
                }`}
              >
                <Shield className="w-4 h-4" />
                Dashboard
              </Link>

              <div className="relative">
                <button
                  onClick={() => setShowOperationsDropdown(!showOperationsDropdown)}
                  className={`operations-button flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                    isGroupActive(['/dashboard', '/appointments', '/queue-management'])
                      ? 'border-white text-white font-medium'
                      : 'border-transparent text-white/70 hover:text-white hover:border-white/30'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  Operations
                  <ChevronDown className="w-3 h-3" />
                </button>

                {showOperationsDropdown && (
                  <div className="operations-dropdown absolute left-0 mt-0 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 border-b border-gray-100"
                      onClick={() => setShowOperationsDropdown(false)}
                    >
                      <ListChecks className="w-4 h-4" />
                      Service Requests
                    </Link>
                    <Link
                      to="/appointments"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 border-b border-gray-100"
                      onClick={() => setShowOperationsDropdown(false)}
                    >
                      <Calendar className="w-4 h-4" />
                      Appointments
                    </Link>
                    <Link
                      to="/queue-management"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700"
                      onClick={() => setShowOperationsDropdown(false)}
                    >
                      <Users className="w-4 h-4" />
                      Queue Monitoring
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          )}

          {!isKiosk && isStudent && (
            <nav className="flex gap-1">
              <Link to="/student-dashboard" className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${isActive('/student-dashboard') ? 'border-white text-white font-medium' : 'border-transparent text-white/70 hover:text-white hover:border-white/30'}`}>
                <User className="w-4 h-4" />My Dashboard
              </Link>
              <Link to="/my-tickets" className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${isActive('/my-tickets') ? 'border-white text-white font-medium' : 'border-transparent text-white/70 hover:text-white hover:border-white/30'}`}>
                <FileText className="w-4 h-4" />My Requests
              </Link>
              <Link to="/appointments" className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${isActive('/appointments') ? 'border-white text-white font-medium' : 'border-transparent text-white/70 hover:text-white hover:border-white/30'}`}>
                <Calendar className="w-4 h-4" />Appointments
              </Link>
              <Link to="/settings" className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${isActive('/settings') ? 'border-white text-white font-medium' : 'border-transparent text-white/70 hover:text-white hover:border-white/30'}`}>
                <Settings className="w-4 h-4" />Settings
              </Link>
            </nav>
          )}

          {!isKiosk && isParent && (
            <nav className="flex gap-1">
              <Link to="/parent-dashboard" className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${isActive('/parent-dashboard') ? 'border-white text-white font-medium' : 'border-transparent text-white/70 hover:text-white hover:border-white/30'}`}>
                <User className="w-4 h-4" />Dashboard
              </Link>
              <Link to="/my-tickets" className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${isActive('/my-tickets') ? 'border-white text-white font-medium' : 'border-transparent text-white/70 hover:text-white hover:border-white/30'}`}>
                <FileText className="w-4 h-4" />Child's Requests
              </Link>
              <Link to="/appointments" className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${isActive('/appointments') ? 'border-white text-white font-medium' : 'border-transparent text-white/70 hover:text-white hover:border-white/30'}`}>
                <Calendar className="w-4 h-4" />Appointments
              </Link>
            </nav>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </div>
    </div>
  );
}
