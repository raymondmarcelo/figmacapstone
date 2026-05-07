import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertCircle, MessageSquare, Send } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';

interface TicketDetailsProps {
  accessToken: string;
  userId: string;
  isAdmin: boolean;
}

interface TicketType {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  userId: string;
  userName: string;
  userEmail: string;
  studentNumber?: string;
  createdAt: string;
  updatedAt?: string;
  queueNumber: number;
}

export function TicketDetails({ accessToken, userId, isAdmin }: TicketDetailsProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<TicketType | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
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
        const foundTicket = data.tickets.find((t: TicketType) => t.id === id);
        if (foundTicket) {
          setTicket(foundTicket);
        }
      }
    } catch (err) {
      console.error('Error fetching ticket:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateTicketStatus = async (status: string) => {
    if (!id) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-32ac272a/tickets/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({ status })
        }
      );

      if (response.ok) {
        fetchTicket();
      }
    } catch (err) {
      console.error('Error updating ticket:', err);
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
      case 'open': return <Clock className="w-6 h-6 text-blue-500" />;
      case 'in-progress': return <AlertCircle className="w-6 h-6 text-yellow-500" />;
      case 'resolved': return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'closed': return <XCircle className="w-6 h-6 text-gray-500" />;
      default: return <Clock className="w-6 h-6" />;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B0000]"></div>
        <p className="mt-4 text-gray-600">Loading ticket details...</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <h3 className="text-xl font-medium text-gray-900 mb-2">Ticket not found</h3>
        <p className="text-gray-600 mb-6">The ticket you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-6 py-3 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>
      </div>
    );
  }

  const canEdit = isAdmin || ticket.userId === userId;

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl font-bold text-[#8B0000]">
                #{ticket.queueNumber}
              </span>
              <h1 className="text-3xl font-bold text-gray-900">
                {ticket.title}
              </h1>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(ticket.priority)}`}>
                {ticket.priority.toUpperCase()} PRIORITY
              </span>
              <div className="flex items-center gap-2">
                {getStatusIcon(ticket.status)}
                <span className="text-lg font-medium text-gray-700 capitalize">
                  {ticket.status.replace('-', ' ')}
                </span>
              </div>
            </div>
          </div>

          {canEdit && (
            <select
              value={ticket.status}
              onChange={(e) => updateTicketStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
            >
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          )}
        </div>

        <div className="border-t border-gray-200 pt-6 mb-6">
          <h2 className="font-medium text-gray-900 mb-3">Description</h2>
          <p className="text-gray-700 whitespace-pre-wrap">
            {ticket.description || 'No description provided.'}
          </p>
        </div>

        <div className="border-t border-gray-200 pt-6 mb-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Submitted by</h3>
              <p className="text-gray-900 font-semibold">{ticket.userName}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Email Address</h3>
              <p className="text-gray-900">{ticket.userEmail}</p>
            </div>
            {ticket.studentNumber && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Student Number</h3>
                <p className="text-gray-900">{ticket.studentNumber}</p>
              </div>
            )}
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Created</h3>
              <p className="text-gray-900">{new Date(ticket.createdAt).toLocaleString()}</p>
            </div>
            {ticket.updatedAt && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Last Updated</h3>
                <p className="text-gray-900">{new Date(ticket.updatedAt).toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-gray-500" />
            <h2 className="font-medium text-gray-900">Comments</h2>
          </div>

          <div className="bg-gray-50 rounded-lg p-8 text-center mb-4">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No comments yet</p>
            <p className="text-sm text-gray-500 mt-1">Comments feature coming soon</p>
          </div>

          <div className="flex gap-3">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              disabled
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
            <button
              disabled
              className="flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
