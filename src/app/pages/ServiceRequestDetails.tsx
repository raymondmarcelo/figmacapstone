import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, User, Clock, CheckCircle, AlertCircle, Paperclip, MessageSquare } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';

interface ServiceRequestDetailsProps {
  accessToken: string;
  userId: string;
  isAdmin: boolean;
  isStaff: boolean;
}

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  serviceType?: string;
  requestorName?: string;
  requestorType?: 'student' | 'parent';
  priority: 'low' | 'medium' | 'high';
  status: 'submitted' | 'assigned' | 'in-progress' | 'pending' | 'completed';
  source?: 'walk-in' | 'online' | 'admin-created';
  userId: string;
  userName: string;
  createdAt: string;
  updatedAt?: string;
  queueNumber: number;
  assignedStaff?: string;
  requestType?: string;
  serviceMode?: 'online' | 'face-to-face';
}

interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
  user: string;
}

export function ServiceRequestDetails({ accessToken, userId, isAdmin, isStaff }: ServiceRequestDetailsProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${month} ${day}, ${year} at ${time}`;
  };

  useEffect(() => {
    fetchRequest();
  }, [id]);

  const fetchRequest = async () => {
    try {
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
        const foundRequest = data.tickets.find((t: ServiceRequest) => t.id === id);

        // Authorization check: Admin and staff can view all tickets, others can only view their own
        if (foundRequest && !isAdmin && !isStaff && foundRequest.userId !== userId) {
          setRequest(null);
          setLoading(false);
          return;
        }

        if (foundRequest) {
          const mappedRequest = {
            ...foundRequest,
            status: mapOldStatusToNew(foundRequest.status),
            requestType: extractRequestType(foundRequest.title),
            assignedStaff: foundRequest.assignedStaff || 'Unassigned',
          };
          setRequest(mappedRequest);
          setActivityLog([
            {
              id: '1',
              action: 'Request submitted',
              timestamp: foundRequest.createdAt,
              user: foundRequest.userName,
            }
          ]);
        } else {
          // Check shared localStorage if not found in API
          const localTicketsStr = localStorage.getItem('tickets');
          const localTickets: ServiceRequest[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];
          const localFound = localTickets.find(t => t.id === id);
          
          if (localFound) {
            const mappedRequest = {
              ...localFound,
              status: mapOldStatusToNew(localFound.status),
              requestType: extractRequestType(localFound.title),
              assignedStaff: localFound.assignedStaff || 'Unassigned',
            };
            setRequest(mappedRequest);
            setActivityLog([
              {
                id: '1',
                action: 'Request submitted',
                timestamp: localFound.createdAt,
                user: localFound.userName,
              }
            ]);
          }
        }
      } else {
        // API failed, check shared localStorage
        const localTicketsStr = localStorage.getItem('tickets');
        const localTickets: ServiceRequest[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];
        const localFound = localTickets.find(t => t.id === id);
        
        if (localFound) {
          const mappedRequest = {
            ...localFound,
            status: mapOldStatusToNew(localFound.status),
            requestType: extractRequestType(localFound.title),
            assignedStaff: localFound.assignedStaff || 'Unassigned',
          };
          setRequest(mappedRequest);
          setActivityLog([
            {
              id: '1',
              action: 'Request submitted',
              timestamp: localFound.createdAt,
              user: localFound.userName,
            }
          ]);
        }
      }
    } catch (err) {
      console.error('Error fetching request:', err);
    } finally {
      setLoading(false);
    }
  };

  const mapOldStatusToNew = (oldStatus: string): 'submitted' | 'assigned' | 'in-progress' | 'pending' | 'completed' => {
    switch (oldStatus) {
      case 'open': return 'submitted';
      case 'in-progress': return 'in-progress';
      case 'resolved': return 'completed';
      case 'closed': return 'completed';
      default: return 'submitted';
    }
  };

  const extractRequestType = (title: string): string => {
    if (title.includes('Document')) return 'Document Request';
    if (title.includes('Academic')) return 'Academic Consultation';
    if (title.includes('Enrollment')) return 'Enrollment Inquiry';
    return 'General Request';
  };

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
      user: userId, // In a real app we'd get the actual name from the user object
      role: isAdmin ? 'admin' : (isStaff ? 'staff' : 'student')
    };
    localStorage.setItem('global_activity_logs', JSON.stringify([newLog, ...localLogs].slice(0, 100)));
  };

  const updateRequestStatus = async (status: string) => {
    if (!id || !request) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-32ac272a/tickets/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({ status: mapNewStatusToOld(status) })
        }
      );

      if (response.ok) {
        // Also update local storage to keep it in sync for components that use it
        const localTicketsStr = localStorage.getItem('tickets');
        if (localTicketsStr) {
            const localTickets = JSON.parse(localTicketsStr);
            const updatedLocal = localTickets.map((t: any) => t.id === id ? { ...t, status: mapNewStatusToOld(status) } : t);
            localStorage.setItem('tickets', JSON.stringify(updatedLocal));
        }

        const statusLabel = status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        addLog('Status Updated', `Request status changed to ${statusLabel}`, 'status_change', `SR-${request.queueNumber.toString().padStart(4, '0')}`, request.userName);
        
        fetchRequest();
      }
    } catch (err) {
      console.error('Error updating request:', err);
    }
  };

  const mapNewStatusToOld = (newStatus: string): string => {
    switch (newStatus) {
      case 'submitted': return 'open';
      case 'assigned': return 'open';
      case 'in-progress': return 'in-progress';
      case 'ready': return 'ready';
      case 'pending': return 'open';
      case 'completed': return 'resolved';
      case 'rejected': return 'closed';
      default: return 'open';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'assigned': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'pending': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'completed': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B0000]"></div>
        <p className="mt-4 text-gray-600">Loading request details...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-medium text-gray-900 mb-2">Access Denied</h3>
        <p className="text-gray-600 mb-6">You don't have permission to view this request, or it doesn't exist.</p>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-6 py-3 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <FileText className="w-6 h-6 text-[#8B0000]" />
                  <span className="text-2xl font-bold text-[#8B0000]">
                    SR-{request.queueNumber.toString().padStart(4, '0')}
                  </span>
                  {request.serviceMode === 'face-to-face' && (
                    <div className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-bold shadow-md">
                      <span className="text-xs uppercase tracking-wider opacity-80">Queue Number</span>
                      <span className="text-xl">#{request.queueNumber}</span>
                    </div>
                  )}
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-3">
                  {request.title}
                </h1>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(request.status)}`}>
                    {request.status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                  </span>
                </div>
              </div>

              {(isAdmin || isStaff) && (
                <div className="ml-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Update Status
                  </label>
                  <select
                    value={request.status}
                    onChange={(e) => updateRequestStatus(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
                  >
                    <option value="submitted">For Approval</option>
                    <option value="in-progress">In Progress</option>
                    <option value="ready">Ready for Collection</option>
                    <option value="rejected">Rejected</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 pt-6 mb-6">
              <h2 className="text-sm font-medium text-gray-500 mb-3">Request Details</h2>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Request Type</p>
                  <p className="font-medium text-gray-900">{request.requestType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Assigned Staff</p>
                  <p className="font-medium text-gray-900">{request.assignedStaff || 'Unassigned'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Requestor</p>
                  <p className="font-medium text-gray-900">{request.userName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Requestor Type</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    (request as any).requestorType === 'student'
                      ? 'bg-blue-100 text-blue-800'
                      : (request as any).requestorType === 'parent'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {(request as any).requestorType === 'student' ? 'Student' : (request as any).requestorType === 'parent' ? 'Parent/Guardian' : 'N/A'}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Source</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    (request as any).source === 'walk-in'
                      ? 'bg-green-100 text-green-800'
                      : (request as any).source === 'online'
                      ? 'bg-blue-100 text-blue-800'
                      : (request as any).source === 'admin-created'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {(request as any).source === 'walk-in' ? 'Face-to-Face' : (request as any).source === 'online' ? 'Online' : (request as any).source === 'admin-created' ? 'Admin-created' : 'N/A'}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Created</p>
                  <p className="font-medium text-gray-900">{formatDateTime(request.createdAt)}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-sm font-medium text-gray-500 mb-3">Description</h2>
              <p className="text-gray-700 whitespace-pre-wrap">
                {request.description || 'No description provided.'}
              </p>
            </div>

            <div className="border-t border-gray-200 pt-6 mt-6">
              <div className="flex items-center gap-2 mb-4">
                <Paperclip className="w-5 h-5 text-gray-500" />
                <h2 className="font-medium text-gray-900">Attachments</h2>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <p className="text-sm text-gray-600">No attachments</p>
              </div>
            </div>
          </div>

          {isAdmin && (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-5 h-5 text-gray-600" />
                <h2 className="font-medium text-gray-900">Internal Notes</h2>
                <span className="text-xs text-gray-500">(Admin Only)</span>
              </div>

              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent mb-3"
                rows={4}
                placeholder="Add internal notes about this request..."
              />

              <button className="bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-2 rounded-lg transition-colors">
                Add Note
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6 sticky top-6">
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-5 h-5 text-gray-600" />
              <h2 className="font-medium text-gray-900">Activity Log</h2>
            </div>

            <div className="space-y-4">
              {activityLog.map((log, index) => (
                <div key={log.id} className="relative pl-6">
                  {index !== activityLog.length - 1 && (
                    <div className="absolute left-2 top-6 bottom-0 w-0.5 bg-gray-200"></div>
                  )}
                  <div className="absolute left-0 top-1">
                    <div className="w-4 h-4 rounded-full bg-[#8B0000]"></div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{log.action}</p>
                    <p className="text-xs text-gray-500 mt-1">{log.user}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDateTime(log.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
