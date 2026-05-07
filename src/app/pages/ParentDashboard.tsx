import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Plus, Clock, CheckCircle, User, AlertCircle } from 'lucide-react';

interface ParentDashboardProps {
  userName: string;
}

export function ParentDashboard({ userName }: ParentDashboardProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Mock data for parent
  const mockStats = {
    totalRequests: 6,
    pending: 2,
    inProgress: 1,
    completed: 3,
  };

  const mockRequests = [
    {
      id: 'req-201',
      requestId: 'SR-0011',
      title: 'Enrollment Inquiry - Incoming Freshman',
      studentName: 'Maria Santos (Daughter)',
      priority: 'high' as const,
      status: 'in-progress' as const,
      createdAt: '2026-04-28T10:30:00Z',
    },
    {
      id: 'req-202',
      requestId: 'SR-0012',
      title: 'Document Request - Good Moral Certificate',
      studentName: 'Maria Santos (Daughter)',
      priority: 'medium' as const,
      status: 'pending' as const,
      createdAt: '2026-04-27T14:20:00Z',
    },
    {
      id: 'req-203',
      requestId: 'SR-0010',
      title: 'Academic Consultation - Course Selection',
      studentName: 'Maria Santos (Daughter)',
      priority: 'low' as const,
      status: 'completed' as const,
      createdAt: '2026-04-26T09:15:00Z',
    },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Parent Dashboard</h2>
        <p className="text-gray-600 mt-1">Welcome, {userName}</p>
        <p className="text-sm text-gray-500">Manage service requests for your child</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Ticket className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{mockStats.totalRequests}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Total Requests</h3>
          <div className="mt-2 text-sm text-gray-500">All time</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <AlertCircle className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{mockStats.pending}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Pending</h3>
          <div className="mt-2 text-sm text-gray-500">Awaiting processing</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{mockStats.inProgress}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">In Progress</h3>
          <div className="mt-2 text-sm text-gray-500">Being processed</div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-3xl font-bold text-gray-900">{mockStats.completed}</span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Completed</h3>
          <div className="mt-2 text-sm text-gray-500">Successfully resolved</div>
        </div>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6 mb-6">
        <div className="flex items-start gap-3">
          <User className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">Representing Student</h3>
            <p className="text-sm text-blue-800">
              You are viewing and managing requests on behalf of <span className="font-medium">Maria Santos</span> (Student ID: 2024-12345)
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Service Requests</h3>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Request
          </button>
        </div>

        {mockRequests.length === 0 ? (
          <div className="text-center py-12">
            <Ticket className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No requests yet</h3>
            <p className="text-gray-600 mb-6">Create your first service request for your child</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-6 py-3 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Request
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {mockRequests.map((request) => (
              <Link
                key={request.id}
                to={`/ticket/${request.id}`}
                className="block p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium text-[#8B0000]">{request.requestId}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(request.priority)}`}>
                        {request.priority.toUpperCase()} PRIORITY
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                        {request.status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </span>
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-1">{request.title}</h4>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {request.studentName}
                      </div>
                      <span>•</span>
                      <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 bg-gradient-to-r from-[#8B0000] to-[#A00000] rounded-lg shadow-lg p-6 text-white">
        <h3 className="text-lg font-semibold mb-3">Important Information</h3>
        <div className="space-y-2 text-sm">
          <p>• All requests are made on behalf of your child and require proper authorization</p>
          <p>• Expected response time: 24-48 hours for most requests</p>
          <p>• For urgent matters, please contact the registrar's office directly</p>
          <p>• You will receive notifications via email for all status updates</p>
        </div>
      </div>
    </div>
  );
}
