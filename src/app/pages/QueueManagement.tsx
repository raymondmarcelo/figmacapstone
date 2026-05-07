import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Clock, Play, Pause, CheckCircle, SkipForward, AlertCircle, ChevronDown, Eye } from 'lucide-react';

interface QueueManagementProps {
  accessToken: string;
  userId: string;
  userRole?: string;
  userName?: string;
}

interface QueueClient {
  id: string;
  requestId: string;
  number: number;
  name: string;
  service: string;
  status: 'waiting' | 'serving' | 'completed';
  waitTime: number;
  window?: string;
  queueType: 'walk-in' | 'appointment';
  priority: 'normal' | 'priority';
  estimatedServiceTime: number;
}

export function QueueManagement({ accessToken, userId }: QueueManagementProps) {
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState('');
  const [queue, setQueue] = useState<QueueClient[]>([]);
  const [showActionDropdown, setShowActionDropdown] = useState<string | null>(null);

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
      user: userName || 'Staff User',
      role: userRole || 'staff'
    };
    localStorage.setItem('global_activity_logs', JSON.stringify([newLog, ...localLogs].slice(0, 100)));
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const loadQueue = () => {
    const globalTicketsStr = localStorage.getItem('tickets');
    const globalTickets: any[] = globalTicketsStr ? JSON.parse(globalTicketsStr) : [];
    
    // Map global tickets to Queue format
    // In Queue Management, we only show "open" (waiting) tickets.
    const mappedQueue: QueueClient[] = globalTickets
      .filter(t => t.status === 'open' && t.queueNumber > 0)
      .map((t, index) => ({
        id: t.id,
        requestId: `SR-${t.queueNumber.toString().padStart(4, '0')}`,
        number: t.queueNumber,
        name: t.userName,
        service: t.title,
        status: 'waiting',
        waitTime: (index + 1) * 5,
        queueType: t.serviceMode === 'face-to-face' ? 'walk-in' : 'appointment',
        priority: 'normal',
        estimatedServiceTime: 10,
      }));

    if (mappedQueue.length > 0) {
      setQueue(mappedQueue);
    } else {
      // Sample data fallback
      setQueue([
        {
          id: '1',
          requestId: 'SR-7102',
          number: 7102,
          name: 'Maria Santos',
          service: 'Document Request',
          status: 'serving',
          waitTime: 5,
          queueType: 'appointment',
          priority: 'normal',
          estimatedServiceTime: 10,
        }
      ]);
    }
  };

  const servingClients = queue.filter((c) => c.status === 'serving');
  const waitingClients = queue.filter((c) => c.status === 'waiting');
  const completedClients = queue.filter((c) => c.status === 'completed');

  const createNotification = (title: string, message: string) => {
    const notification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      time: 'Just now',
      unread: true
    };
    const existingNotifsStr = localStorage.getItem(`notifications_${userId}`);
    const existingNotifs = existingNotifsStr ? JSON.parse(existingNotifsStr) : [];
    existingNotifs.unshift(notification);
    localStorage.setItem(`notifications_${userId}`, JSON.stringify(existingNotifs));
  };

  const handleCallNext = (targetClientId?: string) => {
    const nextClient = targetClientId 
      ? queue.find(c => c.id === targetClientId && c.status === 'waiting')
      : waitingClients[0];

    if (nextClient) {
      const updatedQueue = queue.map(client => {
        if (client.id === nextClient.id) {
          return { ...client, status: 'serving' as const };
        }
        return client;
      });
      setQueue(updatedQueue);
      setSuccessMessage(`Now serving Client #${nextClient.number}`);
      addLog('Client Called', `Now serving #${nextClient.number} - ${nextClient.name}`, 'call', nextClient.requestId, nextClient.name);
      createNotification('Client Called', `Now serving #${nextClient.number} - ${nextClient.name}`);
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  const handleCompleteService = (clientId: string) => {
    const client = queue.find(c => c.id === clientId);
    if (client) {
      const updatedQueue = queue.map(c => {
        if (c.id === clientId) {
          return { ...c, status: 'completed' as const };
        }
        return c;
      });
      setQueue(updatedQueue);

      addLog('Queue Service Completed', `Completed service for #${client.number} - ${client.name}`, 'completion', client.requestId, client.name);
      createNotification('Service Completed', `Completed service for #${client.number} - ${client.name}`);
      setSuccessMessage(`Service completed for ${client?.name}`);
      loadQueue();
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  const handleUpdateGlobalStatus = (requestId: string, status: string) => {
    const localTicketsStr = localStorage.getItem('tickets');
    const localTickets: any[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];
    const updatedTickets = localTickets.map(t => 
      t.id === requestId ? { ...t, status } : t
    );
    localStorage.setItem('tickets', JSON.stringify(updatedTickets));
    
    // Log the change
    const statusLabel = status === 'open' ? 'For Approval' :
                       status === 'in-progress' ? 'In Progress' : 
                       status === 'ready' ? 'Ready for Collection' :
                       status === 'closed' ? 'Rejected' : 'Completed';
    
    addLog('Status Updated', `Client request ${requestId} updated to ${statusLabel}`, 'status_change', requestId);
    
    setSuccessMessage(`Status updated to ${statusLabel}`);
    
    // Clear from current serving if it's "Completed" or "Rejected" or "Ready"
    if (status !== 'in-progress' && status !== 'open') {
       setQueue(prev => prev.filter(c => c.id !== requestId));
    }
    
    loadQueue();
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Queue Management</h2>
        <p className="text-gray-600 mt-1">Real-time queue control and monitoring</p>
      </div>

      {successMessage && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-2.5 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          {successMessage}
        </div>
      )}

      <div className="space-y-4">
        {/* CURRENTLY SERVING */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200 px-4 py-3">
            <h3 className="font-semibold text-gray-900 text-base">Currently Serving</h3>
          </div>

          <div className="p-4">
            {servingClients.length > 0 ? (
              servingClients.map((client) => (
                  <div key={client.id} className="border-2 border-blue-500 rounded-lg p-6 mb-3 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded uppercase tracking-wider">
                        Serving
                      </span>
                      <div className="bg-blue-50 p-2 rounded-lg">
                        <Users className="w-5 h-5 text-blue-600" />
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <div className="text-3xl font-black text-[#8B0000] mb-1">
                        #{client.number}
                      </div>
                      <h4 className="text-xl font-bold text-gray-900">{client.name}</h4>
                      <p className="text-gray-600">{client.service}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                        <Clock className="w-4 h-4" />
                        <span>Waited: {client.waitTime} min</span>
                      </div>
                    </div>

                    <div className="relative">
                      <button
                        onClick={() => setShowActionDropdown(showActionDropdown === client.id ? null : client.id)}
                        className="w-full flex items-center justify-between gap-2 bg-[#1a2332] hover:bg-[#252f41] text-white px-5 py-3 rounded-xl transition-all shadow-md group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="bg-white/10 p-1.5 rounded-lg group-hover:bg-white/20 transition-colors">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-sm">Update Selection</span>
                        </div>
                        <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${showActionDropdown === client.id ? 'rotate-180' : ''}`} />
                      </button>

                      {showActionDropdown === client.id && (
                        <div className="absolute left-0 right-0 mt-3 bg-white border border-gray-200 rounded-xl shadow-2xl z-20 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                          {/* Add Process/View Details option since we removed the direct button */}
                          <button
                            onClick={() => {
                              handleUpdateGlobalStatus(client.id, 'in-progress');
                              navigate(`/ticket/${client.id}`);
                              setShowActionDropdown(null);
                            }}
                            className="w-full text-left px-5 py-4 text-sm text-gray-700 hover:bg-blue-50 flex items-center gap-4 border-b border-gray-100 transition-colors group"
                          >
                            <div className="bg-blue-100 p-2 rounded-lg group-hover:bg-blue-200 transition-colors">
                              <Eye className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="font-bold text-gray-900">Process Request</p>
                                <p className="text-xs text-gray-500">View details and start processing</p>
                            </div>
                          </button>

                          <button
                            onClick={() => {
                              handleUpdateGlobalStatus(client.id, 'open');
                              setShowActionDropdown(null);
                            }}
                            className="w-full text-left px-5 py-4 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-4 border-b border-gray-100 transition-colors"
                          >
                            <CheckCircle className="w-5 h-5 text-blue-600" />
                            <span className="font-bold">For Approval</span>
                          </button>
                          
                          <button
                            onClick={() => {
                              handleUpdateGlobalStatus(client.id, 'ready');
                              setShowActionDropdown(null);
                            }}
                            className="w-full text-left px-5 py-4 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-4 border-b border-gray-100 transition-colors"
                          >
                            <Clock className="w-5 h-5 text-green-600" />
                            <span className="font-bold">Ready for Collection</span>
                          </button>

                          <button
                            onClick={() => {
                              handleUpdateGlobalStatus(client.id, 'closed');
                              handleCompleteService(client.id);
                              setShowActionDropdown(null);
                            }}
                            className="w-full text-left px-5 py-4 text-sm text-red-600 hover:bg-red-50 flex items-center gap-4 border-b border-gray-100 transition-colors"
                          >
                            <AlertCircle className="w-5 h-5 text-red-600" />
                            <span className="font-bold">Rejected</span>
                          </button>

                          <button
                            onClick={() => {
                              handleUpdateGlobalStatus(client.id, 'resolved');
                              handleCompleteService(client.id);
                              setShowActionDropdown(null);
                            }}
                            className="w-full text-left px-5 py-4 text-sm text-green-700 hover:bg-green-50 flex items-center gap-4 transition-colors"
                          >
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            <span className="font-bold">Completed</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
            ) : (
              <div className="text-center py-12">
                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-gray-200">
                    <AlertCircle className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-600 mb-6 font-medium">No client currently being served</p>
                <button
                  onClick={() => handleCallNext()}
                  disabled={waitingClients.length === 0}
                  className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-8 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed font-bold"
                >
                  <SkipForward className="w-5 h-5" />
                  Call Next Client
                </button>
              </div>
            )}
          </div>
        </div>

        {/* WAITING QUEUE */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 text-lg">Waiting Queue</h3>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
              {waitingClients.length} in line
            </span>
          </div>

          <div className="p-6 max-h-[500px] overflow-y-auto">
            {waitingClients.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400 font-medium">The queue is currently empty</p>
              </div>
            ) : (
              <div className="space-y-4">
                {waitingClients.map((client) => (
                  <div
                    key={client.id}
                    className="border-2 border-gray-50 rounded-2xl p-5 hover:border-[#8B0000]/20 hover:bg-red-50/10 transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-red-50 transition-colors">
                            <span className="text-xl font-black text-gray-400 group-hover:text-[#8B0000]">#{client.number}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 text-base">{client.name}</h4>
                          <p className="text-sm text-gray-500">{client.service}</p>
                        </div>
                        <div className="text-right text-xs text-gray-400 flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
                          <Clock className="w-3.5 h-3.5" />
                          <span className="font-bold">~{client.waitTime}m wait</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCallNext(client.id)}
                        className="ml-6 flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-6 py-3 rounded-xl transition-all font-bold text-sm whitespace-nowrap shadow-md active:scale-95"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Call Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
