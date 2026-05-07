import { useState, useEffect } from 'react';
import { History, Search, Filter, Clock, User, ArrowRight, CheckCircle, AlertCircle, Calendar, Shield, Users } from 'lucide-react';

interface ActivityLogEntry {
  id: string;
  action: string;
  ticketId?: string;
  studentName?: string;
  details: string;
  timestamp: string;
  user: string;
  role: 'admin' | 'staff' | 'student';
  type: 'status_change' | 'assignment' | 'completion' | 'rejection' | 'queue_call' | 'appointment';
}

interface ActivityLogsProps {
  userRole?: string;
}

export function ActivityLogs({ userRole }: ActivityLogsProps) {
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'staff' | 'admin'>('all');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, 10000); // More frequent refresh for real-time feel
    return () => clearInterval(interval);
  }, []);

  const loadLogs = () => {
    const localLogsStr = localStorage.getItem('global_activity_logs');
    if (localLogsStr) {
      try {
        const parsedLogs = JSON.parse(localLogsStr);
        setLogs(parsedLogs.sort((a: any, b: any) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        ));
      } catch (e) {
        console.error('Error parsing logs', e);
        setLogs([]);
      }
    } else {
      // Default sample logs if empty
      const sampleLogs: ActivityLogEntry[] = [
        {
          id: '1',
          action: 'System Initialized',
          details: 'Activity logging system started',
          timestamp: new Date().toISOString(),
          user: 'System',
          role: 'admin',
          type: 'status_change'
        }
      ];
      setLogs(sampleLogs);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.ticketId && log.ticketId.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesTab = activeTab === 'all' || log.role === activeTab;
    const matchesType = filterType === 'all' || log.type === filterType;
    
    return matchesSearch && matchesTab && matchesType;
  });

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

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'status_change': return <ArrowRight className="w-4 h-4 text-blue-500" />;
      case 'completion': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejection': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'queue_call': return <Users className="w-4 h-4 text-purple-500" />;
      case 'appointment': return <Calendar className="w-4 h-4 text-orange-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <History className="w-8 h-8 text-[#8B0000]" />
          System Activity Logs
        </h1>
        <p className="text-gray-600 mt-2">Comprehensive audit trail of all staff and admin actions.</p>
      </div>

      {/* Role Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-6 py-2 rounded-lg text-sm transition-all ${
            activeTab === 'all' ? 'bg-white text-gray-900 shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All Activity
        </button>
        <button
          onClick={() => setActiveTab('staff')}
          className={`px-6 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
            activeTab === 'staff' ? 'bg-[#8B0000] text-white shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Staff Logs
        </button>
        <button
          onClick={() => setActiveTab('admin')}
          className={`px-6 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
            activeTab === 'admin' ? 'bg-[#1a2332] text-white shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Shield className="w-4 h-4" />
          Admin Logs
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Filters Header */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by action, user, or ticket ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] text-sm"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] text-sm font-medium"
          >
            <option value="all">All Types</option>
            <option value="status_change">Status Changes</option>
            <option value="queue_call">Queue Calls</option>
            <option value="appointment">Appointments</option>
            <option value="completion">Completions</option>
            <option value="rejection">Rejections</option>
          </select>
        </div>

        {/* Logs List */}
        <div className="divide-y divide-gray-100">
          {filteredLogs.length === 0 ? (
            <div className="p-12 text-center">
              <History className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No activity logs found matching your criteria.</p>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors flex items-start gap-4">
                <div className={`p-2 rounded-xl mt-1 ${
                  log.role === 'admin' ? 'bg-[#1a2332]/10' : 'bg-[#8B0000]/10'
                }`}>
                  {getLogIcon(log.type)}
                </div>
                
                <div className="flex-1 min-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-gray-900 text-sm truncate">
                      <span className="font-medium">{log.action}</span>
                      {log.ticketId && (
                        <span className="ml-2 text-[#8B0000] font-mono">[{log.ticketId}]</span>
                      )}
                    </h3>
                    <span className="text-xs text-gray-400 whitespace-nowrap ml-4">
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-2 line-clamp-1">{log.details}</p>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        log.role === 'admin' ? 'bg-[#1a2332]' : 'bg-[#8B0000]'
                      }`} />
                      <span className="text-xs text-gray-700 capitalize font-medium">{log.role}: {log.user}</span>
                    </div>
                    {log.studentName && (
                      <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                        <User className="w-3 h-3" />
                        <span>Student: {log.studentName}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
