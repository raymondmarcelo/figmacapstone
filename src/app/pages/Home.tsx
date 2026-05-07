import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Plus, Clock, CheckCircle, Calendar, TrendingUp, FileText } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';

interface HomeProps {
  accessToken: string;
  userId: string;
  userName: string;
}

interface TicketType {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  userId: string;
  userName: string;
  createdAt: string;
  queueNumber: number;
}

export function Home({ accessToken, userId, userName }: HomeProps) {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      // Load local tickets from shared localStorage
      const localTicketsStr = localStorage.getItem('tickets');
      const localTickets: TicketType[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];
      
      // Filter for this user
      const myLocalTickets = localTickets.filter(t => t.userId === userId);

      // If there are local tickets, always show them
      if (myLocalTickets.length > 0) {
        setTickets(myLocalTickets);
        setLoading(false);
        return;
      }

      // Try to fetch from API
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
        setTickets(myTickets);
      } else {
        setTickets([]);
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: tickets.length,
    active: tickets.filter(t => t.status === 'open' || t.status === 'in-progress').length,
    completed: tickets.filter(t => t.status === 'resolved').length,
    pending: tickets.filter(t => t.status === 'open').length,
  };

  return (
    <div>
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {userName}!</h1>
        <p className="text-gray-600 mt-2">Track your service requests and appointments in one place</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Ticket className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.total}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Total Requests</h3>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.active}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Active Requests</h3>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.completed}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Completed Requests</h3>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.pending}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Pending Requests</h3>
        </div>
      </div>

      {/* Quick Actions Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/student-dashboard"
            className="flex flex-col items-center gap-3 p-6 border-2 border-gray-200 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors group"
          >
            <div className="bg-red-100 p-4 rounded-lg group-hover:bg-red-200 transition-colors">
              <Plus className="w-8 h-8 text-[#8B0000]" />
            </div>
            <div className="text-center">
              <h4 className="font-medium text-gray-900 mb-1">Create Service Request</h4>
              <p className="text-sm text-gray-600">Submit a new support request</p>
            </div>
          </Link>

          <Link
            to="/student-dashboard"
            className="flex flex-col items-center gap-3 p-6 border-2 border-gray-200 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors group"
          >
            <div className="bg-blue-100 p-4 rounded-lg group-hover:bg-blue-200 transition-colors">
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
            <div className="text-center">
              <h4 className="font-medium text-gray-900 mb-1">Schedule Appointment</h4>
              <p className="text-sm text-gray-600">Book a consultation slot</p>
            </div>
          </Link>

          <Link
            to="/my-tickets"
            className="flex flex-col items-center gap-3 p-6 border-2 border-gray-200 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors group"
          >
            <div className="bg-green-100 p-4 rounded-lg group-hover:bg-green-200 transition-colors">
              <FileText className="w-8 h-8 text-green-600" />
            </div>
            <div className="text-center">
              <h4 className="font-medium text-gray-900 mb-1">View My Requests</h4>
              <p className="text-sm text-gray-600">Track all your requests</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Need Help Section */}
      <div className="bg-gradient-to-r from-[#8B0000] to-[#A00000] rounded-lg shadow-lg p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold mb-2">Need Help?</h3>
            <p className="text-white/90 text-lg">
              Our support team is here to assist you with any questions or concerns.
            </p>
          </div>
          <Link
            to="/student-dashboard"
            className="bg-white text-[#8B0000] px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors text-lg"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
