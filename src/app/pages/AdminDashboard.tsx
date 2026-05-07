import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Clock, CheckCircle, AlertCircle, FileText, TrendingUp, BarChart3, Activity, User, ListChecks, Shield, Plus, Calendar } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';
import { TicketType, CreateServiceRequestModal, ScheduleAppointmentModal } from '../components/ServiceModals';

interface AdminDashboardProps {
  accessToken: string;
  userId: string;
  userName: string;
  userEmail: string;
}

interface StaffPerformance {
  name: string;
  handled: number;
  avgTurnaround: string;
}

export function AdminDashboard({ accessToken, userId, userName, userEmail }: AdminDashboardProps) {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState('Admin');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchTickets();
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

  const fetchTickets = async () => {
    try {
      // Load local tickets from shared localStorage
      const localTicketsStr = localStorage.getItem('tickets');
      const localTickets: TicketType[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-32ac272a/tickets`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        // Merge API tickets with local ones, avoiding duplicates
        const apiTickets = data.tickets || [];
        const merged = [...localTickets];
        apiTickets.forEach((at: TicketType) => {
          if (!merged.find(lt => lt.id === at.id)) {
            merged.push(at);
          }
        });
        setTickets(merged);
      } else {
        // If API fails, just show local tickets
        setTickets(localTickets);
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
      // Fallback to local tickets on error
      const localTicketsStr = localStorage.getItem('tickets');
      const localTickets: TicketType[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];
      setTickets(localTickets);
    } finally {
      setLoading(false);
    }
  };

  // Robust stats calculation
  const allTickets = (() => {
    try {
      const localStr = localStorage.getItem('tickets');
      const local = localStr ? JSON.parse(localStr) : [];
      const localArr = Array.isArray(local) ? local : [];
      const merged = Array.isArray(tickets) ? [...tickets] : [];
      
      localArr.forEach(lt => {
        if (lt && lt.id && !merged.find(t => t.id === lt.id)) {
          merged.push(lt);
        }
      });
      return merged;
    } catch (e) {
      console.error("Error parsing tickets for stats:", e);
      return Array.isArray(tickets) ? tickets : [];
    }
  })();

  // Calculate stats from merged tickets
  const countOpen       = allTickets.filter(t => t.status === 'open').length;
  const countInProgress = allTickets.filter(t => t.status === 'in-progress').length;
  const countReady      = allTickets.filter(t => t.status === 'ready').length;
  const countRejected   = allTickets.filter(t => t.status === 'closed').length;
  const countCompleted  = allTickets.filter(t => t.status === 'resolved').length;
  const countTotal      = allTickets.length;

  // Staff performance (mock data)
  const staffPerformance: StaffPerformance[] = [
    { name: 'Maria Santos', handled: 24, avgTurnaround: '11 min' },
    { name: 'Juan Dela Cruz', handled: 18, avgTurnaround: '13 min' },
    { name: 'Pedro Garcia', handled: 15, avgTurnaround: '15 min' },
    { name: 'Ana Lopez', handled: 12, avgTurnaround: '10 min' },
  ];

  // ITIL Metrics
  const slaCompliance = allTickets.length ? ((countCompleted / allTickets.length) * 100).toFixed(0) : 87;
  const avgTurnaround = '12 min';
  const queueEfficiency = '92.5%';
  const serviceAvailability = '4 / 4 Windows';

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {displayName}!</h1>
        <p className="text-gray-600 mt-2">Control Tower - TRAIL Service Request Management System</p>
        <p className="text-sm text-gray-500">Real-time oversight and monitoring</p>
      </div>

      {/* 🔴 STATUS SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {/* For Approval */}
        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-blue-500 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-blue-50 p-2 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countOpen}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">For Approval</h3>
        </Link>

        {/* In Progress */}
        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-yellow-500 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-yellow-50 p-2 rounded-lg">
              <Activity className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countInProgress}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">In Progress</h3>
        </Link>

        {/* Ready for Collection */}
        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-green-400 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-green-50 p-2 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countReady}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">Ready for Collection</h3>
        </Link>

        {/* Rejected */}
        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-red-500 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-red-50 p-2 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countRejected}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">Rejected</h3>
        </Link>

        {/* Completed */}
        <Link to="/dashboard" className="bg-white rounded-xl shadow p-4 border-t-4 border-emerald-600 hover:shadow-md transition-shadow block">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-emerald-50 p-2 rounded-lg">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{countCompleted}</span>
          </div>
          <h3 className="text-xs font-semibold text-gray-600">Completed</h3>
        </Link>

        {/* Total */}
        <div className="bg-[#8B0000] rounded-xl shadow p-4 border-t-4 border-[#6B0000]">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">{countTotal}</span>
          </div>
          <h3 className="text-xs font-semibold text-white/80">Total Requests</h3>
        </div>
      </div>

      {/* 📜 ACTIVITY LOGS SECTION */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
          <ListChecks className="w-5 h-5 text-gray-600" />
          <h2 className="text-xl font-bold text-gray-900">Recent Activity Logs</h2>
        </div>

        <div className="space-y-4">
          {(() => {
            const globalLogsStr = localStorage.getItem('global_activity_logs');
            const globalLogs = globalLogsStr ? JSON.parse(globalLogsStr).slice(0, 5) : [];
            
            if (globalLogs.length === 0) {
              return <div className="text-center py-8 text-gray-500">No recent activity</div>;
            }

            return globalLogs.map((log: any) => (
              <div key={log.id} className="flex items-start gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors border border-gray-50">
                <div className={`p-2 rounded-full mt-1 ${log.role === 'admin' ? 'bg-[#1a2332]/10' : 'bg-[#8B0000]/10'}`}>
                  {log.type === 'status_change' ? <FileText className="w-4 h-4 text-blue-600" /> : <Clock className="w-4 h-4 text-gray-600" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{log.action}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{log.details}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
                      <Shield className="w-2.5 h-2.5" />
                      {log.role}: {log.user}
                    </span>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
                {log.ticketId && (
                  <Link 
                    to={`/activity-logs`}
                    className="text-xs font-medium text-[#8B0000] hover:underline"
                  >
                    Details
                  </Link>
                )}
              </div>
            ));
          })()}
        </div>
      </div>

      {/* ⚡ QUICK ACTIONS SECTION */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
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
              <p className="text-sm text-gray-600">Submit a support request</p>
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
              <p className="text-sm text-gray-600">Book a consultation slot</p>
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
          isAdmin={true}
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
