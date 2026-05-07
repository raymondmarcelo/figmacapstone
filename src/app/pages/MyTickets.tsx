import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Plus, Clock, CheckCircle, XCircle, AlertCircle, Search, Upload, Info } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';

interface MyTicketsProps {
  accessToken: string;
  userId: string;
}

interface TicketType {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'ready' | 'resolved' | 'closed';
  userId: string;
  userName: string;
  serviceMode?: 'online' | 'face-to-face';
  createdAt: string;
  queueNumber: number;
}

export function MyTickets({ accessToken, userId }: MyTicketsProps) {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'for-approval' | 'in-progress' | 'ready' | 'rejected' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      // Load local tickets from shared localStorage
      const allLocalTicketsStr = localStorage.getItem('tickets');
      const allLocalTickets: TicketType[] = allLocalTicketsStr ? JSON.parse(allLocalTicketsStr) : [];
      
      // Filter for this user
      const localTickets = allLocalTickets.filter(t => t.userId === userId);

      // Check if we should show sample data (flag in localStorage)
      const showSamples = localStorage.getItem(`show_samples_${userId}`) !== 'false';

      // If there are local tickets, always show them (no samples)
      if (localTickets.length > 0) {
        setTickets(localTickets);
        setLoading(false);
        return;
      }

      // Try to fetch from API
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
          const myTickets = data.tickets.filter((ticket: TicketType) => ticket.userId === userId);

          if (myTickets.length > 0) {
            setTickets(myTickets);
          } else if (showSamples) {
            // Only show samples if no real tickets and samples not disabled
            const sampleTickets: TicketType[] = [
              {
                id: 'sample-1',
                title: 'Transcript of Records Request',
                description: 'Need official transcript for job application',
                priority: 'high',
                status: 'in-progress',
                userId: userId,
                userName: 'Sample User',
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                queueNumber: 1045
              },
              {
                id: 'sample-2',
                title: 'Certificate of Good Moral',
                description: 'Required for scholarship application',
                priority: 'medium',
                status: 'open',
                userId: userId,
                userName: 'Sample User',
                createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                queueNumber: 1046
              },
              {
                id: 'sample-3',
                title: 'Student ID Replacement',
                description: 'Lost student ID, need replacement',
                priority: 'low',
                status: 'resolved',
                userId: userId,
                userName: 'Sample User',
                createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                queueNumber: 1047
              }
            ];
            setTickets(sampleTickets);
          } else {
            setTickets([]);
          }
        } else if (showSamples) {
          // API failed, show samples
          const sampleTickets: TicketType[] = [
            {
              id: 'sample-1',
              title: 'Transcript of Records Request',
              description: 'Need official transcript for job application',
              priority: 'high',
              status: 'in-progress',
              userId: userId,
              userName: 'Sample User',
              createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1045
            },
            {
              id: 'sample-2',
              title: 'Certificate of Good Moral',
              description: 'Required for scholarship application',
              priority: 'medium',
              status: 'open',
              userId: userId,
              userName: 'Sample User',
              createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1046
            },
            {
              id: 'sample-3',
              title: 'Student ID Replacement',
              description: 'Lost student ID, need replacement',
              priority: 'low',
              status: 'resolved',
              userId: userId,
              userName: 'Sample User',
              createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1047
            }
          ];
          setTickets(sampleTickets);
        } else {
          setTickets([]);
        }
      } catch (apiErr) {
        console.error('API Error:', apiErr);
        if (showSamples) {
          const sampleTickets: TicketType[] = [
            {
              id: 'sample-1',
              title: 'Transcript of Records Request',
              description: 'Need official transcript for job application',
              priority: 'high',
              status: 'in-progress',
              userId: userId,
              userName: 'Sample User',
              createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1045
            },
            {
              id: 'sample-2',
              title: 'Certificate of Good Moral',
              description: 'Required for scholarship application',
              priority: 'medium',
              status: 'open',
              userId: userId,
              userName: 'Sample User',
              createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1046
            },
            {
              id: 'sample-3',
              title: 'Student ID Replacement',
              description: 'Lost student ID, need replacement',
              priority: 'low',
              status: 'resolved',
              userId: userId,
              userName: 'Sample User',
              createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1047
            }
          ];
          setTickets(sampleTickets);
        } else {
          setTickets([]);
        }
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setTickets([]);
    } finally {
      setLoading(false);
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <Clock className="w-5 h-5 text-blue-500" />;
      case 'in-progress': return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'ready': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'resolved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'closed': return <XCircle className="w-5 h-5 text-gray-500" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  // Filter tickets based on active tab
  const getFilteredTickets = () => {
    let filtered = tickets;

    // Apply tab filter
    if (activeTab === 'active') {
      filtered = filtered.filter(t => t.status === 'open' || t.status === 'in-progress');
    } else if (activeTab === 'for-approval') {
      filtered = filtered.filter(t => t.status === 'open');
    } else if (activeTab === 'in-progress') {
      filtered = filtered.filter(t => t.status === 'in-progress');
    } else if (activeTab === 'ready') {
      filtered = filtered.filter(t => t.status === 'ready');
    } else if (activeTab === 'rejected') {
      filtered = filtered.filter(t => t.status === 'closed');
    } else if (activeTab === 'completed') {
      filtered = filtered.filter(t => t.status === 'resolved');
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.queueNumber.toString().includes(query) ||
        t.title.toLowerCase().includes(query) ||
        t.description?.toLowerCase().includes(query)
      );
    }

    return filtered;
  };

  const filteredTickets = getFilteredTickets();

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">My Requests</h2>
        <p className="text-gray-600 mt-1">
          {tickets.length} request{tickets.length !== 1 ? 's' : ''} submitted
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-4">
        <div className="flex gap-8 border-b border-gray-200">
          {[
            { key: 'all', label: 'All' },
            { key: 'active', label: 'Active' },
            { key: 'for-approval', label: 'For Approval' },
            { key: 'in-progress', label: 'In Progress' },
            { key: 'ready', label: 'Ready for Collection' },
            { key: 'rejected', label: 'Rejected' },
            { key: 'completed', label: 'Completed' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`pb-3 px-1 font-medium text-sm transition-colors relative ${
                activeTab === tab.key
                  ? 'text-gray-900'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8B0000]"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search requests by number or title..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent text-base"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B0000]"></div>
          <p className="mt-4 text-gray-600">Loading your requests...</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Ticket className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No requests yet</h3>
          <p className="text-gray-600">Create a service request from your dashboard.</p>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No matching requests</h3>
          <p className="text-gray-600 mb-6">Try adjusting your search or filter criteria</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map((ticket) => (
            <Link
              key={ticket.id}
              to={`/ticket/${ticket.id}`}
              className="block bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xl font-bold text-[#8B0000]">
                      REQ-{ticket.queueNumber.toString().padStart(5, '0')}
                    </span>
                    {ticket.serviceMode === 'face-to-face' && (
                      <span className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm font-bold flex items-center gap-1 shadow-sm">
                        Queue Number: #{ticket.queueNumber}
                      </span>
                    )}
                    {activeTab === 'all' && (
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        ticket.status === 'open' ? 'bg-blue-100 text-blue-800' :
                        ticket.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                        ticket.status === 'ready' ? 'bg-green-100 text-green-800 border border-green-200' :
                        ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                        ticket.status === 'closed' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {ticket.status === 'open' ? 'For Approval' :
                         ticket.status === 'in-progress' ? 'In Progress' :
                         ticket.status === 'ready' ? 'Ready for Collection' :
                         ticket.status === 'resolved' ? 'Completed' :
                         ticket.status === 'closed' ? 'Rejected' :
                         ticket.status}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {ticket.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">Document Request</p>
                  {ticket.description && (
                    <p className="text-gray-600 mb-3 line-clamp-2">{ticket.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>Submitted: {formatDate(ticket.createdAt)}</span>
                  </div>
                </div>
                {activeTab !== 'all' && (
                  <div className="flex items-center gap-2 ml-4">
                    {getStatusIcon(ticket.status)}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

    </div>
  );
}

