import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Plus, Clock, CheckCircle, Calendar, TrendingUp, Upload, Info, Video, MapPin } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';

interface StudentDashboardProps {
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

export function StudentDashboard({ accessToken, userId, userName }: StudentDashboardProps) {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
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
        setTickets(myTickets);
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: tickets.length,
    active: tickets.filter(t => t.status === 'open' || t.status === 'in-progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    pending: tickets.filter(t => t.status === 'open').length,
  };

  const recentTickets = tickets.slice(0, 5);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Welcome, {userName}!</h2>
        <p className="text-gray-600 mt-1">Here's an overview of your activity</p>
      </div>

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
            <span className="text-3xl font-bold text-gray-900">{stats.resolved}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Resolved Requests</h3>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{stats.pending}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Pending Review</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Recent Requests</h3>
            <Link
              to="/my-tickets"
              className="text-sm text-[#8B0000] hover:text-[#A00000] font-medium"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B0000]"></div>
            </div>
          ) : recentTickets.length === 0 ? (
            <div className="text-center py-8">
              <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-4">No requests yet</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Your First Service Request
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTickets.map((ticket) => (
                <Link
                  key={ticket.id}
                  to={`/ticket/${ticket.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-[#8B0000]">#{ticket.queueNumber}</span>
                        <span className="font-medium text-gray-900">{ticket.title}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                        {ticket.description}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="capitalize">{ticket.status.replace('-', ' ')}</span>
                        <span>•</span>
                        <span>{new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-900 mb-6">Quick Actions</h3>

          <div className="space-y-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="w-full flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors"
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
              className="w-full flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors"
            >
              <div className="bg-blue-100 p-3 rounded-lg">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-left">
                <h4 className="font-medium text-gray-900">Schedule Appointment</h4>
                <p className="text-sm text-gray-600">Book a consultation slot</p>
              </div>
            </button>

            <Link
              to="/my-tickets"
              className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors"
            >
              <div className="bg-green-100 p-3 rounded-lg">
                <Ticket className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-left">
                <h4 className="font-medium text-gray-900">View My Requests</h4>
                <p className="text-sm text-gray-600">Track all your requests</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-[#8B0000] to-[#A00000] rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">Need Help?</h3>
            <p className="text-white/90">
              Our support team is here to assist you with any questions or concerns.
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-white text-[#8B0000] px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
          >
            Contact Support
          </button>
        </div>
      </div>

      {showCreateModal && (
        <CreateServiceRequestModal
          accessToken={accessToken}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchTickets();
          }}
        />
      )}

      {showAppointmentModal && (
        <ScheduleAppointmentModal
          userName={userName}
          onClose={() => setShowAppointmentModal(false)}
          onSuccess={() => {
            setShowAppointmentModal(false);
          }}
        />
      )}
    </div>
  );
}

interface CreateServiceRequestModalProps {
  accessToken: string;
  onClose: () => void;
  onSuccess: () => void;
}

function CreateServiceRequestModal({ accessToken, onClose, onSuccess }: CreateServiceRequestModalProps) {
  const [requestType, setRequestType] = useState('Document Request');
  const [documentType, setDocumentType] = useState('Transcript');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getTurnaroundTime = (type: string) => {
    const times: Record<string, string> = {
      'Document Request': '3-5 business days',
      'Consultation': '1-2 business days',
      'General Inquiry': '1-3 business days',
      'Approval Request': '5-7 business days'
    };
    return times[type] || '2-4 business days';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-32ac272a/tickets`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({ title, description, priority })
        }
      );

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to create request');
        setLoading(false);
        return;
      }

      onSuccess();
    } catch (err) {
      console.error('Error creating request:', err);
      setError('Failed to create request. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Service Request</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="requestType" className="block text-sm font-medium text-gray-700 mb-2">
              Request Type
            </label>
            <select
              id="requestType"
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
            >
              <option value="Document Request">Document Request</option>
              <option value="Consultation">Consultation</option>
              <option value="General Inquiry">General Inquiry</option>
              <option value="Approval Request">Approval Request</option>
            </select>
          </div>

          {requestType === 'Document Request' && (
            <div>
              <label htmlFor="documentType" className="block text-sm font-medium text-gray-700 mb-2">
                Document Type
              </label>
              <select
                id="documentType"
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              >
                <option value="Transcript">Transcript</option>
                <option value="Certificate of Grades">Certificate of Grades</option>
                <option value="Clearance">Clearance</option>
                <option value="Good Moral">Good Moral</option>
                <option value="ID Replacement">ID Replacement</option>
                <option value="Other">Other</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              placeholder="Brief description of the request"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              placeholder="Provide more details about your request..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Attachment (Optional)
            </label>
            <button
              type="button"
              className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#8B0000] hover:bg-red-50 transition-colors flex items-center justify-center gap-2 text-gray-600 hover:text-[#8B0000]"
            >
              <Upload className="w-5 h-5" />
              <span>Click to upload supporting files</span>
            </button>
            <p className="text-xs text-gray-500 mt-1">Supported formats: PDF, JPG, PNG (Max 5MB)</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Expected Turnaround Time</p>
                <p className="text-sm text-blue-700 mt-1">
                  Usually processed in {getTurnaroundTime(requestType)}
                </p>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ScheduleAppointmentModalProps {
  userName: string;
  onClose: () => void;
  onSuccess: () => void;
}

function ScheduleAppointmentModal({ userName, onClose, onSuccess }: ScheduleAppointmentModalProps) {
  const [type, setType] = useState<'walk-in' | 'online'>('walk-in');
  const [platform, setPlatform] = useState('Google Meet');
  const [service, setService] = useState('Document Request');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      console.log('Appointment scheduled:', {
        type,
        platform: type === 'online' ? platform : undefined,
        service,
        date,
        time,
        notes,
        userName,
      });
      alert(`Appointment request submitted! You will receive confirmation once approved by admin.`);
      setLoading(false);
      onSuccess();
    }, 500);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Schedule Appointment</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Appointment Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('walk-in')}
                className={`p-4 border-2 rounded-lg text-center transition-colors ${
                  type === 'walk-in'
                    ? 'border-[#8B0000] bg-red-50 text-[#8B0000]'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <MapPin className="w-6 h-6 mx-auto mb-2" />
                <span className="font-medium">Walk-in</span>
              </button>
              <button
                type="button"
                onClick={() => setType('online')}
                className={`p-4 border-2 rounded-lg text-center transition-colors ${
                  type === 'online'
                    ? 'border-[#8B0000] bg-red-50 text-[#8B0000]'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Video className="w-6 h-6 mx-auto mb-2" />
                <span className="font-medium">Online</span>
              </button>
            </div>
          </div>

          {type === 'online' && (
            <div>
              <label htmlFor="platform" className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Platform
              </label>
              <select
                id="platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              >
                <option value="Google Meet">Google Meet</option>
                <option value="Zoom">Zoom</option>
                <option value="Microsoft Teams">Microsoft Teams</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="service" className="block text-sm font-medium text-gray-700 mb-2">
              Service Type
            </label>
            <select
              id="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
            >
              <option value="Document Request">Document Request</option>
              <option value="Academic Consultation">Academic Consultation</option>
              <option value="Enrollment Inquiry">Enrollment Inquiry</option>
              <option value="General Inquiry">General Inquiry</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Date
              </label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Time
              </label>
              <input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              placeholder="Any specific concerns or requirements..."
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Appointment Request</p>
                <p className="text-sm text-blue-700 mt-1">
                  Your appointment request will be reviewed by admin. You will be notified once confirmed.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
