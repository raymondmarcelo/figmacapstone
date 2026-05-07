import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Clock, CheckCircle, AlertCircle, TrendingUp, Activity, User, FileText, ListChecks, Plus, Calendar } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';
import { TicketType, CreateServiceRequestModal, ScheduleAppointmentModal } from '../components/ServiceModals';

interface StaffDashboardProps {
  userName: string;
  userId: string;
  userEmail: string;
  accessToken: string;
}

// TicketType is now imported

interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
  user: string;
  type: 'ticket' | 'appointment';
}

export function StaffDashboard({ userName, userId, userEmail, accessToken }: StaffDashboardProps) {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState(userName);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  // Load user name from localStorage settings
  useEffect(() => {
    const savedSettings = localStorage.getItem(`user_settings_${userId}`);
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      if (settings.name) {
        setDisplayName(settings.name);
      }
    }
  }, [userId]);

  const fetchData = async () => {
    try {
      // Load local tickets from shared localStorage
      const localTicketsStr = localStorage.getItem('tickets');
      const localTickets: TicketType[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];

      // Load appointments
      const localAppointmentsStr = localStorage.getItem('appointments');
      const localAppointments: any[] = localAppointmentsStr ? JSON.parse(localAppointmentsStr) : [];

      // Simulate API fetch (or real fetch if needed)
      setTickets(localTickets);

      // Generate activity log from both tickets and appointments
      const logs: ActivityLog[] = [
        ...localTickets.map(t => ({
          id: t.id,
          action: `New request: ${t.title}`,
          timestamp: t.createdAt,
          user: t.userName,
          type: 'ticket' as const
        })),
        ...localAppointments.map(a => ({
          id: a.id,
          action: `New appointment scheduled`,
          timestamp: a.date,
          user: a.client,
          type: 'appointment' as const
        }))
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setActivityLog(logs.slice(0, 10)); // Top 10 recent
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Calculate stats from localStorage tickets with safety
  const allLocalTickets = (() => {
    try {
      const localStr = localStorage.getItem('tickets');
      const parsed = localStr ? JSON.parse(localStr) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("Error parsing tickets for staff stats:", e);
      return [];
    }
  })();

  const countOpen       = allLocalTickets.filter((t: any) => t.status === 'open').length;
  const countInProgress = allLocalTickets.filter((t: any) => t.status === 'in-progress').length;
  const countReady      = allLocalTickets.filter((t: any) => t.status === 'ready').length;
  const countRejected   = allLocalTickets.filter((t: any) => t.status === 'closed').length;
  const countCompleted  = allLocalTickets.filter((t: any) => t.status === 'resolved').length;
  const countTotal      = allLocalTickets.length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {displayName}!</h1>
        <p className="text-gray-600 mt-2">Work Hub - TRAIL Service Management System</p>
      </div>

      {/* STATUS SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-blue-500 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-blue-50 p-2 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countOpen}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">For Approval</h3>
        </Link>

        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-yellow-500 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-yellow-50 p-2 rounded-lg">
              <Activity className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countInProgress}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">In Progress</h3>
        </Link>

        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-green-400 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-green-50 p-2 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countReady}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">Ready for Collection</h3>
        </Link>

        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-red-500 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-red-50 p-2 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countRejected}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">Rejected</h3>
        </Link>

        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-emerald-600 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-emerald-50 p-2 rounded-lg">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countCompleted}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">Completed</h3>
        </Link>

        <div className="bg-[#8B0000] rounded-xl shadow p-4 border-t-4 border-[#6B0000]">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <ListChecks className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">{countTotal}</span>
          </div>
          <h3 className="text-xs font-semibold text-white/80">Total Requests</h3>
        </div>
      </div>

      {/* 📜 ACTIVITY LOGS SECTION */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
          <ListChecks className="w-5 h-5 text-gray-600" />
          <h2 className="text-xl font-bold text-gray-900">Recent Activity Logs</h2>
        </div>

        <div className="space-y-4">
          {(() => {
            const globalLogsStr = localStorage.getItem('global_activity_logs');
            const globalLogs = globalLogsStr ? JSON.parse(globalLogsStr).slice(0, 10) : [];
            
            if (globalLogs.length === 0) {
              return <div className="text-center py-8 text-gray-500">No recent activity</div>;
            }

            return globalLogs.map((log: any) => (
              <div key={log.id} className="flex items-start gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors border border-gray-50">
                <div className={`p-2 rounded-full mt-1 ${log.role === 'admin' ? 'bg-[#1a2332]/10' : 'bg-[#8B0000]/10'}`}>
                   {log.type === 'ticket' || log.type === 'status_change' ? (
                    <FileText className="w-4 h-4 text-red-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{log.action}</p>
                   <p className="text-xs text-gray-600 mt-0.5">{log.details}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-500 flex items-center gap-1 font-bold">
                      <User className="w-3 h-3" />
                      {log.user} ({log.role})
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>
                </div>
                <Link 
                  to={log.ticketId ? `/activity-logs` : '/appointments'}
                  className="text-xs font-medium text-[#8B0000] hover:underline"
                >
                  View
                </Link>
              </div>
            ));
          })()}
        </div>
        
        {false && (
          <div className="mt-6 pt-4 border-t border-gray-100 text-center">
            <button className="text-sm font-semibold text-gray-500 hover:text-gray-900">
              Load More Activity
            </button>
          </div>
        )}
      </div>
      {/* ⚡ QUICK ACTIONS SECTION */}
      <div className="bg-white rounded-lg shadow p-6 mt-8">
        <h3 className="font-semibold text-gray-900 mb-6">Quick Actions</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors"
          >
            <div className="bg-red-100 p-3 rounded-lg">
              <Plus className="w-6 h-6 text-[#8B0000]" />
            </div>
            <div className="text-left">
              <h4 className="font-medium text-gray-900">Create New Service Request</h4>
              <p className="text-sm text-gray-600">Submit a request on behalf of a student</p>
            </div>
          </button>

          <button
            onClick={() => setShowAppointmentModal(true)}
            className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors"
          >
            <div className="bg-blue-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-left">
              <h4 className="font-medium text-gray-900">Schedule Appointment</h4>
              <p className="text-sm text-gray-600">Book a consultation slot for a student</p>
            </div>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="fixed bottom-4 right-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2 shadow-lg z-50 animate-in fade-in slide-in-from-right duration-300">
          <CheckCircle className="w-4 h-4" />
          {successMessage}
        </div>
      )}

      {showCreateModal && (
        <CreateServiceRequestModal
          accessToken={accessToken}
          userId={userId}
          userName={userName}
          userEmail={userEmail}
          isAdmin={true} // Staff can also book on behalf of others
          onClose={() => setShowCreateModal(false)}
          onSuccess={(newTicket) => {
            const localTicketsStr = localStorage.getItem('tickets');
            const localTickets: TicketType[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];
            localTickets.unshift(newTicket);
            localStorage.setItem('tickets', JSON.stringify(localTickets));
            setTickets([newTicket, ...tickets]);
            setShowCreateModal(false);
            setSuccessMessage('Service request created successfully!');
            setTimeout(() => setSuccessMessage(''), 5000);
          }}
        />
      )}

      {showAppointmentModal && (
        <ScheduleAppointmentModal
          accessToken={accessToken}
          userName={userName}
          userId={userId}
          userEmail={userEmail}
          isAdmin={true}
          onClose={() => setShowAppointmentModal(false)}
          onSuccess={() => {
            setShowAppointmentModal(false);
            setSuccessMessage('Appointment request submitted successfully!');
            setTimeout(() => {
              setSuccessMessage('');
            }, 5000);
          }}
        />
      )}
    </div>
  );
}
