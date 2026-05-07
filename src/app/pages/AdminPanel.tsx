import { useState, useEffect } from 'react';
import { Users, Ticket, BarChart3, TrendingUp, Clock, CheckCircle, Play, XCircle, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { projectId } from '../../../utils/supabase/info';

interface AdminPanelProps {
  accessToken: string;
}

interface TicketType {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'ready' | 'resolved' | 'closed';
  userId: string;
  userName: string;
  createdAt: string;
  queueNumber: number;
}

export function AdminPanel({ accessToken }: AdminPanelProps) {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchTickets();
    const interval = setInterval(fetchTickets, 5000);
    return () => clearInterval(interval);
  }, [accessToken]);

  const fetchTickets = async () => {
    try {
      // Load local tickets from shared localStorage
      const localTicketsStr = localStorage.getItem('tickets');
      const localTickets: TicketType[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];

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
          const apiTickets = data.tickets || [];
          // Merge API tickets with local ones, avoiding duplicates
          const merged = [...localTickets];
          apiTickets.forEach((at: TicketType) => {
            if (!merged.find(lt => lt.id === at.id)) {
              merged.push(at);
            }
          });
          setTickets(merged);
        } else {
          setTickets(localTickets);
        }
      } catch (apiErr) {
        console.error('API Error:', apiErr);
        setTickets(localTickets);
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    totalTickets: tickets.length,
    openTickets: tickets.filter(t => t.status === 'open').length,
    inProgressTickets: tickets.filter(t => t.status === 'in-progress').length,
    readyTickets: tickets.filter(t => t.status === 'ready').length,
    resolvedTickets: tickets.filter(t => t.status === 'resolved').length,
    closedTickets: tickets.filter(t => t.status === 'closed').length,
    highPriority: tickets.filter(t => t.priority === 'high').length,
    uniqueUsers: new Set(tickets.map(t => t.userId)).size,
  };

  const recentTickets = tickets
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const handleAcceptRequest = (ticketId: string) => {
    // Simulate accepting a request
    setTickets(prev => prev.map(t =>
      t.id === ticketId ? { ...t, status: 'in-progress' as const } : t
    ));
    setSuccessMessage('Service request accepted successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleMarkReady = (ticketId: string) => {
    // Simulate marking as ready
    setTickets(prev => prev.map(t =>
      t.id === ticketId ? { ...t, status: 'ready' as const } : t
    ));
    setSuccessMessage('Service request marked as Ready for Collection!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleProcessRequest = (ticketId: string, newStatus: 'resolved' | 'closed') => {
    // Simulate processing a request
    setTickets(prev => prev.map(t =>
      t.id === ticketId ? { ...t, status: newStatus } : t
    ));
    setSuccessMessage(`Service request ${newStatus === 'resolved' ? 'resolved' : 'closed'} successfully!`);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleReassignRequest = (ticketId: string) => {
    setSuccessMessage('Service request reassigned successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Service Requests Management</h2>
        <p className="text-gray-600 mt-1">Accept, process, and manage student service requests</p>
      </div>

      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          {successMessage}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B0000]"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <Ticket className="w-6 h-6 text-blue-600" />
                </div>
                <span className="text-3xl font-bold text-gray-900">{stats.totalTickets}</span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">Total Tickets</h3>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-yellow-100 p-3 rounded-lg">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
                <span className="text-3xl font-bold text-gray-900">{stats.openTickets}</span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">Open Tickets</h3>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-green-100 p-3 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <span className="text-3xl font-bold text-gray-900">{stats.resolvedTickets}</span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">Resolved Tickets</h3>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-purple-100 p-3 rounded-lg">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <span className="text-3xl font-bold text-gray-900">{stats.uniqueUsers}</span>
              </div>
              <h3 className="text-sm font-medium text-gray-600">Active Users</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-gray-600" />
                <h3 className="font-medium text-gray-900">Ticket Status Distribution</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Open</span>
                    <span className="font-medium text-gray-900">{stats.openTickets}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${stats.totalTickets ? (stats.openTickets / stats.totalTickets) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">In Progress</span>
                    <span className="font-medium text-gray-900">{stats.inProgressTickets}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{ width: `${stats.totalTickets ? (stats.inProgressTickets / stats.totalTickets) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Ready for Collection</span>
                    <span className="font-medium text-gray-900">{stats.readyTickets}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-400 h-2 rounded-full"
                      style={{ width: `${stats.totalTickets ? (stats.readyTickets / stats.totalTickets) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Resolved</span>
                    <span className="font-medium text-gray-900">{stats.resolvedTickets}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${stats.totalTickets ? (stats.resolvedTickets / stats.totalTickets) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Closed</span>
                    <span className="font-medium text-gray-900">{stats.closedTickets}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gray-500 h-2 rounded-full"
                      style={{ width: `${stats.totalTickets ? (stats.closedTickets / stats.totalTickets) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-gray-600" />
                <h3 className="font-medium text-gray-900">Priority Breakdown</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span className="text-sm text-gray-700">High Priority</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">{stats.highPriority}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                    <span className="text-sm text-gray-700">Medium Priority</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">
                    {tickets.filter(t => t.priority === 'medium').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-green-500 rounded"></div>
                    <span className="text-sm text-gray-700">Low Priority</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">
                    {tickets.filter(t => t.priority === 'low').length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Service Requests</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  {tickets.length} total request{tickets.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
            <div className="space-y-3">
              {recentTickets.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No service requests yet</p>
              ) : (
                recentTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Link
                            to={`/ticket/${ticket.id}`}
                            className="font-medium text-[#8B0000] hover:text-[#A00000] transition-colors"
                          >
                            #{ticket.queueNumber}
                          </Link>
                          <span className="font-medium text-gray-900">{ticket.title}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {ticket.userName} • {new Date(ticket.createdAt).toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-700">{ticket.description}</p>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium text-center ${
                          ticket.priority === 'high' ? 'bg-red-100 text-red-800' :
                          ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {ticket.priority.toUpperCase()}
                        </span>
                        <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800 capitalize text-center">
                          {ticket.status.replace('-', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                      {ticket.status === 'open' && (
                        <button
                          onClick={() => handleAcceptRequest(ticket.id)}
                          className="flex items-center gap-1 bg-[#8B0000] hover:bg-[#A00000] text-white px-3 py-1.5 rounded text-sm transition-colors"
                        >
                          <Play className="w-3 h-3" />
                          Accept Request
                        </button>
                      )}
                        {ticket.status === 'in-progress' && (
                          <>
                            <button
                              onClick={() => handleMarkReady(ticket.id)}
                              className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded text-sm transition-colors"
                            >
                              <CheckCircle className="w-3 h-3" />
                              Mark Ready
                            </button>
                            <button
                              onClick={() => handleProcessRequest(ticket.id, 'resolved')}
                              className="flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white px-3 py-1.5 rounded text-sm transition-colors"
                            >
                              <CheckCircle className="w-3 h-3" />
                              Mark Resolved
                            </button>
                          </>
                        )}
                        {ticket.status === 'ready' && (
                          <button
                            onClick={() => handleProcessRequest(ticket.id, 'resolved')}
                            className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded text-sm transition-colors"
                          >
                            <CheckCircle className="w-3 h-3" />
                            Mark Resolved
                          </button>
                        )}
                      {ticket.status === 'resolved' && (
                        <button
                          onClick={() => handleProcessRequest(ticket.id, 'closed')}
                          className="flex items-center gap-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-1.5 rounded text-sm transition-colors"
                        >
                          <XCircle className="w-3 h-3" />
                          Close Request
                        </button>
                      )}
                      <Link
                        to={`/ticket/${ticket.id}`}
                        className="flex items-center gap-1 border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded text-sm transition-colors ml-auto"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
