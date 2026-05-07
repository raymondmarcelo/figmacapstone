import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Clock, CheckCircle, AlertCircle, Search, User, ChevronDown, Mail } from 'lucide-react';

interface DashboardProps {
  accessToken: string;
  userId: string;
}

interface ServiceRequest {
  id: string;
  ticketId: string;
  studentName: string;
  studentEmail: string;
  serviceType: string;
  priority: 'low' | 'medium' | 'high';
  rawStatus: string; // the raw status from localStorage
  estimatedTime: number;
  createdAt: string;
}

type TabStatus = 'all' | 'open' | 'in-progress' | 'ready' | 'closed' | 'resolved';

const STATUS_TABS: { key: TabStatus; label: string; color: string; activeColor: string }[] = [
  { key: 'all',        label: 'Active',              color: 'text-gray-600',   activeColor: 'bg-white text-gray-900 shadow-sm' },
  { key: 'open',       label: 'For Approval',        color: 'text-gray-500',   activeColor: 'bg-blue-600 text-white shadow-sm' },
  { key: 'in-progress',label: 'In Progress',         color: 'text-gray-500',   activeColor: 'bg-yellow-500 text-white shadow-sm' },
  { key: 'ready',      label: 'Ready for Collection',color: 'text-gray-500',   activeColor: 'bg-green-600 text-white shadow-sm' },
  { key: 'closed',     label: 'Rejected',            color: 'text-gray-500',   activeColor: 'bg-red-600 text-white shadow-sm' },
  { key: 'resolved',   label: 'Completed',           color: 'text-gray-500',   activeColor: 'bg-gray-800 text-white shadow-sm' },
];

const getStatusBadge = (rawStatus: string) => {
  switch (rawStatus) {
    case 'open':        return { label: 'For Approval',         cls: 'bg-blue-100 text-blue-800' };
    case 'in-progress': return { label: 'In Progress',          cls: 'bg-yellow-100 text-yellow-800' };
    case 'ready':       return { label: 'Ready for Collection', cls: 'bg-green-100 text-green-800' };
    case 'closed':      return { label: 'Rejected',             cls: 'bg-red-100 text-red-800' };
    case 'resolved':    return { label: 'Completed',            cls: 'bg-gray-100 text-gray-700' };
    default:            return { label: rawStatus,              cls: 'bg-gray-100 text-gray-700' };
  }
};

export function Dashboard({ accessToken, userId }: DashboardProps) {
  const [tasks, setTasks] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showActionDropdown, setShowActionDropdown] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<TabStatus>('all');
  const [successMessage, setSuccessMessage] = useState('');

  const addLog = (action: string, details: string, type: string, ticketId?: string, studentName?: string) => {
    const localLogsStr = localStorage.getItem('global_activity_logs');
    const localLogs = localLogsStr ? JSON.parse(localLogsStr) : [];
    const newLog = {
      id: Math.random().toString(36).substr(2, 9),
      action,
      details,
      type,
      ticketId,
      studentName,
      timestamp: new Date().toISOString(),
      user: 'Staff User',
      role: 'staff'
    };
    localStorage.setItem('global_activity_logs', JSON.stringify([newLog, ...localLogs].slice(0, 100)));
  };

  useEffect(() => {
    loadTasks();
  }, [userId]);

  useEffect(() => {
    const interval = setInterval(loadTasks, 5000);
    return () => clearInterval(interval);
  }, [userId]);

  const loadTasks = () => {
    try {
      const globalTicketsStr = localStorage.getItem('tickets');
      let globalTickets: any[] = [];
      try {
        const parsed = globalTicketsStr ? JSON.parse(globalTicketsStr) : [];
        globalTickets = Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        console.error("Error parsing tickets for dashboard:", e);
      }

      // Show ALL tickets regardless of status
      const mappedTasks: ServiceRequest[] = globalTickets
        .map(t => ({
          id: t.id,
          ticketId: t.queueNumber > 0 ? `SR-${t.queueNumber.toString().padStart(4, '0')}` : `ON-${t.id.slice(-4)}`,
          studentName: t.userName,
          studentEmail: t.userEmail,
          serviceType: t.title,
          priority: t.priority || 'medium',
          rawStatus: t.status,
          estimatedTime: 15,
          createdAt: t.createdAt || new Date().toISOString(),
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setTasks(mappedTasks);
    } catch (err) {
      console.error('Error loading tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateGlobalStatus = (taskId: string, newStatus: string) => {
    const globalTicketsStr = localStorage.getItem('tickets');
    const globalTickets: any[] = globalTicketsStr ? JSON.parse(globalTicketsStr) : [];
    const updatedTickets = globalTickets.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
    localStorage.setItem('tickets', JSON.stringify(updatedTickets));
    const task = tasks.find(t => t.id === taskId);
    const { label } = getStatusBadge(newStatus);
    addLog('Status Updated', `Request ${task?.ticketId} updated to ${label}`, 'status_change', task?.ticketId, task?.studentName);
    setSuccessMessage(`Status updated to ${label}`);
    loadTasks();
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // "Active" tab = everything that is NOT completed or rejected
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = searchQuery === '' ||
      task.ticketId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.serviceType.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab = activeTab === 'all'
      ? (task.rawStatus !== 'resolved' && task.rawStatus !== 'closed')
      : task.rawStatus === activeTab;

    return matchesSearch && matchesTab;
  });

  const countForTab = (tab: TabStatus) => {
    if (tab === 'all') return tasks.filter(t => t.rawStatus !== 'resolved' && t.rawStatus !== 'closed').length;
    return tasks.filter(t => t.rawStatus === tab).length;
  };

  const getActionDropdown = (task: ServiceRequest) => (
    <div className="relative">
      <button
        onClick={(e) => {
          e.preventDefault();
          setShowActionDropdown(showActionDropdown === task.id ? null : task.id);
        }}
        className="flex items-center gap-1.5 bg-[#8B0000] hover:bg-[#A00000] text-white px-3 py-2 rounded-lg transition-colors font-medium text-xs shadow-sm"
      >
        Update
        <ChevronDown className={`w-3 h-3 transition-transform ${showActionDropdown === task.id ? 'rotate-180' : ''}`} />
      </button>

      {showActionDropdown === task.id && (
        <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-2xl z-20 overflow-hidden animate-in fade-in zoom-in duration-200">
          <button
            onClick={() => { updateGlobalStatus(task.id, 'open'); setShowActionDropdown(null); }}
            className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 flex items-center gap-3 border-b border-gray-100"
          >
            <CheckCircle className="w-4 h-4 text-blue-600" />
            For Approval
          </button>
          <button
            onClick={() => { updateGlobalStatus(task.id, 'in-progress'); setShowActionDropdown(null); }}
            className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-yellow-50 flex items-center gap-3 border-b border-gray-100"
          >
            <Clock className="w-4 h-4 text-yellow-600" />
            In Progress
          </button>
          <button
            onClick={() => { updateGlobalStatus(task.id, 'ready'); setShowActionDropdown(null); }}
            className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-green-50 flex items-center gap-3 border-b border-gray-100"
          >
            <CheckCircle className="w-4 h-4 text-green-600" />
            Ready for Collection
          </button>
          <button
            onClick={() => { updateGlobalStatus(task.id, 'closed'); setShowActionDropdown(null); }}
            className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 border-b border-gray-100"
          >
            <AlertCircle className="w-4 h-4 text-red-600" />
            Rejected
          </button>
          <button
            onClick={() => { updateGlobalStatus(task.id, 'resolved'); setShowActionDropdown(null); }}
            className="w-full text-left px-4 py-3 text-sm text-green-700 hover:bg-green-50 flex items-center gap-3"
          >
            <CheckCircle className="w-4 h-4 text-green-700" />
            Completed
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Service Requests</h2>
        <p className="text-gray-600 mt-1">Manage and update all student service requests.</p>
      </div>

      {successMessage && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-2.5 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          {successMessage}
        </div>
      )}

      {/* Status Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-5 overflow-x-auto">
        {STATUS_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === tab.key ? tab.activeColor : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              activeTab === tab.key ? 'bg-white/20 text-current' : 'bg-gray-200 text-gray-600'
            }`}>
              {countForTab(tab.key)}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by ticket ID, student name, or service type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B0000]"></div>
          <p className="mt-4 text-gray-600">Loading requests...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Ticket className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No requests found</h3>
          <p className="text-gray-500 text-sm">
            {searchQuery ? 'Try a different search term.' : `No requests with this status yet.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const { label: statusLabel, cls: statusCls } = getStatusBadge(task.rawStatus);

            return (
              <div
                key={task.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <Link
                        to={`/ticket/${task.id}`}
                        className="font-bold text-[#8B0000] hover:text-[#A00000] transition-colors text-sm"
                      >
                        {task.ticketId}
                      </Link>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusCls}`}>
                        {statusLabel}
                      </span>
                    </div>
                    <div className="mb-2 p-2 bg-gray-50 rounded-lg border border-gray-100">
                      <div className="flex items-center gap-2 mb-0.5">
                        <User className="w-4 h-4 text-[#8B0000]" />
                        <span className="font-bold text-gray-900 text-base">{task.studentName}</span>
                      </div>
                      {task.studentEmail && (
                        <div className="flex items-center gap-2 text-xs text-gray-600 ml-6">
                          <Mail className="w-3 h-3" />
                          <span>{task.studentEmail}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate font-medium">{task.serviceType}</p>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {getActionDropdown(task)}
                    <Link
                      to={`/ticket/${task.id}`}
                      className="px-3 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-center"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
