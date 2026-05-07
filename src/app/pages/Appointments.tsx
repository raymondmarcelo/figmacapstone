import { useState, useEffect } from 'react';
import { Calendar, Clock, User, Plus, Video, MapPin, Eye, RotateCcw, XCircle, ExternalLink, AlertCircle, Briefcase, UserCheck, Settings, CheckCircle, X, ChevronDown, Mail } from 'lucide-react';

interface AppointmentsProps {
  accessToken: string;
  userName: string;
  userId: string;
  userRole?: string;
  userEmail: string;
}

interface AppointmentSlot {
  id: string;
  title?: string;
  date: string;
  time: string;
  type: 'walk-in' | 'online';
  client: string;
  userEmail?: string;
  service: string;
  status: 'scheduled' | 'pending-approval' | 'reschedule-requested' | 'cancelled' | 'completed';
  staff: string;
  meetingWith: string;
  meetingWithRole: string;
  meetingWithDepartment: string;
  platform?: string;
  meetingLink?: string;
  studentRequest?: {
    type: 'reschedule' | 'cancel';
    requestedDate?: string;
    requestedTime?: string;
    reason?: string;
  };
  studentNumber?: string;
  notes?: string;
}

export function Appointments({ accessToken, userName, userId, userRole, userEmail }: AppointmentsProps) {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [viewDetailsAppointment, setViewDetailsAppointment] = useState<AppointmentSlot | null>(null);
  const [rescheduleAppointment, setRescheduleAppointment] = useState<AppointmentSlot | null>(null);
  const [cancelAppointment, setCancelAppointment] = useState<AppointmentSlot | null>(null);
  const [manageAppointment, setManageAppointment] = useState<AppointmentSlot | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [appointments, setAppointments] = useState<AppointmentSlot[]>([]);

  const isAdmin = userRole === 'admin';

  useEffect(() => {
    loadAppointments();
  }, [userId, userEmail]);

  // Auto-refresh appointments every 5 seconds to detect new appointments
  useEffect(() => {
    const interval = setInterval(() => {
      loadAppointments();
    }, 5000);
    return () => clearInterval(interval);
  }, [userId, userEmail]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const loadAppointments = () => {
    // Use a global key for all appointments so Admins can see student requests
    const globalKey = 'global_appointments';
    const appointmentsStr = localStorage.getItem(globalKey);
    const allAppointments: AppointmentSlot[] = appointmentsStr ? JSON.parse(appointmentsStr) : [];

    let userAppointments: AppointmentSlot[] = [];
    
    if (isAdmin || userRole === 'staff') {
      // Admins and Staff see all appointments
      userAppointments = allAppointments;
    } else {
      // Students see only their own appointments
      userAppointments = allAppointments.filter(apt =>
        apt.userEmail === userEmail || apt.client === userName
      );
    }

    // Check if we should show sample data
    const showSamples = localStorage.getItem(`show_appointment_samples_${userId}`) !== 'false';

    if (userAppointments.length > 0) {
      setAppointments(userAppointments);
      // Disable samples once user has real appointments
      localStorage.setItem(`show_appointment_samples_${userId}`, 'false');
    } else if (showSamples) {
      // Show sample appointments
      const sampleAppointments: AppointmentSlot[] = [
    {
      id: '1',
      title: 'Document Request Appointment',
      date: '2026-05-02',
      time: '10:00 AM',
      type: 'walk-in',
      client: userName,
      userEmail: userEmail,
      service: 'Document Request',
      status: 'scheduled',
      staff: 'Maria Santos',
      meetingWith: 'Ms. Jane Doe',
      meetingWithRole: 'Registrar',
      meetingWithDepartment: 'Registrar Office',
    },
    {
      id: '2',
      title: 'Academic Consultation',
      date: '2026-05-05',
      time: '2:00 PM',
      type: 'online',
      client: userName,
      userEmail: userEmail,
      service: 'Academic Consultation',
      status: 'scheduled',
      staff: 'Juan Dela Cruz',
      meetingWith: 'Dr. Roberto Cruz',
      meetingWithRole: 'Program Chair',
      meetingWithDepartment: 'Information Systems Department',
      platform: 'Google Meet',
      meetingLink: 'https://meet.google.com/abc-defg-hij',
    },
    {
      id: '3',
      date: '2026-04-28',
      time: '3:00 PM',
      type: 'online',
      client: userName,
      service: 'Enrollment Inquiry',
      status: 'reschedule-requested',
      staff: 'Pedro Garcia',
      meetingWith: 'Ms. Carmen Reyes',
      meetingWithRole: 'Enrollment Officer',
      meetingWithDepartment: 'Student Affairs Office',
      platform: 'Zoom',
      studentRequest: {
        type: 'reschedule',
        requestedDate: '2026-05-01',
        requestedTime: '2:00 PM',
        reason: 'Conflict with another class schedule',
      },
      notes: 'Student prefers afternoon slots',
    },
    {
      id: '4',
      date: '2026-04-25',
      time: '11:00 AM',
      type: 'walk-in',
      client: userName,
      service: 'General Inquiry',
      status: 'completed',
      staff: 'Ana Lopez',
      meetingWith: "Dean's Office",
      meetingWithRole: 'Dean',
      meetingWithDepartment: 'College of Information and Computing Sciences',
    },
    {
      id: '5',
      date: '2026-04-20',
      time: '9:00 AM',
      type: 'online',
      client: userName,
      service: 'Document Request',
      status: 'cancelled',
      staff: 'Maria Santos',
      meetingWith: 'Mr. John Smith',
      meetingWithRole: 'IT Support Specialist',
      meetingWithDepartment: 'IT Support Office',
    },
      ];
      setAppointments(sampleAppointments);
    } else {
      setAppointments([]);
    }
  };

  const upcomingAppointments = appointments.filter(
    (apt) => apt.status === 'scheduled' || apt.status === 'pending-approval' || apt.status === 'reschedule-requested'
  );
  const pastAppointments = appointments.filter(
    (apt) => apt.status === 'completed' || apt.status === 'cancelled'
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled':
        return { color: 'bg-green-100 text-green-800 border-green-200', label: 'Scheduled' };
      case 'pending-approval':
        return { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Pending Approval' };
      case 'reschedule-requested':
        return { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Reschedule Requested' };
      case 'cancelled':
        return { color: 'bg-red-100 text-red-800 border-red-200', label: 'Cancelled' };
      case 'completed':
        return { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Completed' };
      default:
        return { color: 'bg-gray-100 text-gray-800 border-gray-200', label: status };
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {isAdmin || userRole === 'staff' ? 'Manage Appointments' : 'My Appointments'}
        </h2>
        <p className="text-gray-600 mt-1">
          {isAdmin || userRole === 'staff' 
            ? 'Oversee and manage all service appointments' 
            : 'View and manage your scheduled appointments'}
        </p>
      </div>

      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          {successMessage}
        </div>
      )}

      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'upcoming'
                  ? 'text-[#8B0000] border-b-2 border-[#8B0000]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Upcoming ({upcomingAppointments.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'history'
                  ? 'text-[#8B0000] border-b-2 border-[#8B0000]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              History ({pastAppointments.length})
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'upcoming' ? (
            <div className="space-y-4">
              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-900 mb-2">No appointments yet</h3>
                  <p className="text-gray-600">Schedule one from your dashboard.</p>
                </div>
              ) : (
                upcomingAppointments.map((appointment) => {
                  const statusBadge = getStatusBadge(appointment.status);
                  return (
                    <div
                      key={appointment.id}
                      className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3 flex-wrap">
                            {appointment.type === 'online' ? (
                              <Video className="w-5 h-5 text-blue-500" />
                            ) : (
                              <MapPin className="w-5 h-5 text-green-500" />
                            )}
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusBadge.color}`}>
                              {statusBadge.label}
                            </span>
                            {isAdmin && appointment.studentRequest && (
                              <span className="px-3 py-1 rounded-full text-xs font-bold border bg-orange-100 text-orange-800 border-orange-300 flex items-center gap-1 animate-pulse">
                                {appointment.studentRequest.type === 'reschedule' ? (
                                  <>
                                    <RotateCcw className="w-3 h-3" />
                                    Reschedule Requested
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3 h-3" />
                                    Cancel Requested
                                  </>
                                )}
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {appointment.service}
                          </h3>
                          {(isAdmin || userRole === 'staff') && (
                            <div className="mb-4 p-3 bg-red-50/50 rounded-lg border border-red-100/50">
                              <div className="flex items-center gap-2 mb-1">
                                <User className="w-4 h-4 text-[#8B0000]" />
                                <span className="font-bold text-[#8B0000] text-base">{appointment.client}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600 ml-6">
                                <Mail className="w-3.5 h-3.5" />
                                <span>{appointment.userEmail}</span>
                              </div>
                            </div>
                          )}
                          <div className="grid grid-cols-2 gap-3 text-sm text-gray-600">
                            {(appointment.service.toLowerCase().includes('consultation') || appointment.service.toLowerCase().includes('inquiry')) && (
                              <div className="flex items-center gap-2">
                                <Briefcase className="w-4 h-4 text-gray-400" />
                                <span className="font-medium">Meeting With:</span> {appointment.meetingWith}
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-400" />
                              <span className="font-medium">Staff:</span> {appointment.staff}
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              {formatDate(appointment.date)}
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-400" />
                              {appointment.time}
                            </div>
                            {appointment.type === 'online' && appointment.platform && (
                              <div className="flex items-center gap-2">
                                <Video className="w-4 h-4 text-gray-400" />
                                {appointment.platform}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-3 ml-4 min-w-[200px]">
                          {isAdmin || userRole === 'staff' ? (
                            <>
                              {/* Primary Action */}
                              <button
                                onClick={() => setManageAppointment(appointment)}
                                className="px-4 py-2 text-sm bg-[#8B0000] hover:bg-[#A00000] text-white rounded-lg transition-colors flex items-center justify-center gap-2 font-medium"
                              >
                                <Settings className="w-4 h-4" />
                                Manage
                              </button>

                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => setViewDetailsAppointment(appointment)}
                                className="px-4 py-2 text-sm bg-[#8B0000] hover:bg-[#A00000] text-white rounded-lg transition-colors flex items-center gap-2"
                              >
                                <Eye className="w-4 h-4" />
                                View Details
                              </button>
                              {appointment.status === 'scheduled' && (
                                <>
                                  <button
                                    onClick={() => setRescheduleAppointment(appointment)}
                                    className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                                  >
                                    <RotateCcw className="w-4 h-4" />
                                    Request Reschedule
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                      <div className="border-t border-gray-100 pt-3 mt-2">
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Changes are subject to admin approval
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {pastAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No appointment history</p>
                </div>
              ) : (
                pastAppointments.map((appointment) => {
                  const statusBadge = getStatusBadge(appointment.status);
                  return (
                    <div
                      key={appointment.id}
                      className="border border-gray-200 rounded-lg p-5 bg-gray-50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            {appointment.type === 'online' ? (
                              <Video className="w-5 h-5 text-gray-400" />
                            ) : (
                              <MapPin className="w-5 h-5 text-gray-400" />
                            )}
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusBadge.color}`}>
                              {statusBadge.label}
                            </span>
                          </div>
                          <h3 className="text-lg font-semibold text-gray-700 mb-3">
                            {appointment.service}
                          </h3>
                          <div className="grid grid-cols-2 gap-3 text-sm text-gray-500">
                            {(appointment.service.toLowerCase().includes('consultation') || appointment.service.toLowerCase().includes('inquiry')) && (
                              <div className="flex items-center gap-2">
                                <Briefcase className="w-4 h-4 text-gray-400" />
                                <span className="font-medium">Meeting With:</span> {appointment.meetingWith}
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-400" />
                              <span className="font-medium">Staff:</span> {appointment.staff}
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              {formatDate(appointment.date)}
                            </div>

                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          {isAdmin ? (
                            <button
                              onClick={() => setManageAppointment(appointment)}
                              className="px-4 py-2 text-sm bg-[#8B0000] hover:bg-[#A00000] text-white rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
                            >
                              <Settings className="w-4 h-4" />
                              Manage
                            </button>
                          ) : (
                            <button
                              onClick={() => setViewDetailsAppointment(appointment)}
                              className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-white transition-colors flex items-center gap-2"
                            >
                              <Eye className="w-4 h-4" />
                              View Details
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {viewDetailsAppointment && (
        <ViewDetailsModal
          appointment={viewDetailsAppointment}
          onClose={() => setViewDetailsAppointment(null)}
        />
      )}

      {rescheduleAppointment && (
        <RequestRescheduleModal
          appointment={rescheduleAppointment}
          userId={userId}
          onClose={() => setRescheduleAppointment(null)}
          onSuccess={(message) => {
            showSuccess(message);
            loadAppointments(); // Reload appointments to show updated data
          }}
        />
      )}

      {cancelAppointment && (
        <CancelAppointmentModal
          appointment={cancelAppointment}
          userId={userId}
          userEmail={userEmail}
          onClose={() => setCancelAppointment(null)}
          onSuccess={(message) => {
            showSuccess(message);
            loadAppointments(); // Reload to reflect changes
          }}
        />
      )}

      {manageAppointment && (isAdmin || userRole === 'staff') && (
        <ManageAppointmentModal
          appointment={manageAppointment}
          userId={userId}
          onClose={() => setManageAppointment(null)}
          onSuccess={(msg) => {
            showSuccess(msg);
            loadAppointments();
          }}
        />
      )}
    </div>
  );
}

function ViewDetailsModal({
  appointment,
  onClose,
}: {
  appointment: AppointmentSlot;
  onClose: () => void;
}) {
  const statusBadge = {
    'scheduled': { color: 'bg-green-100 text-green-800 border-green-200', label: 'Scheduled' },
    'pending-approval': { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Pending Approval' },
    'reschedule-requested': { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Reschedule Requested' },
    'cancelled': { color: 'bg-red-100 text-red-800 border-red-200', label: 'Cancelled' },
    'completed': { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Completed' },
  }[appointment.status] || { color: 'bg-gray-100 text-gray-800', label: appointment.status };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full my-8 max-h-[90vh] overflow-y-auto">
        {/* Header - Sticky */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-lg">
          <h2 className="text-2xl font-bold text-gray-900">Appointment Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="space-y-4 px-6 py-6">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusBadge.color}`}>
              {statusBadge.label}
            </span>

          <div>
            <label className="text-sm font-medium text-gray-600">Service</label>
            <p className="text-lg font-semibold text-gray-900 mt-1">{appointment.service}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Date</label>
              <p className="text-gray-900 mt-1">{new Date(appointment.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</p>
            </div>

          </div>

          {(appointment.service.toLowerCase().includes('consultation') || appointment.service.toLowerCase().includes('inquiry')) && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <UserCheck className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-semibold text-blue-900">Meeting Information</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-blue-700">Student Name</label>
                  <p className="text-sm text-blue-900 font-medium mt-1">{appointment.client}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-blue-700">Email Address</label>
                  <p className="text-sm text-blue-900 mt-1">{appointment.userEmail}</p>
                </div>
                {appointment.studentNumber && (
                  <div>
                    <label className="text-xs font-medium text-blue-700">Student Number</label>
                    <p className="text-sm text-blue-900 mt-1">{appointment.studentNumber}</p>
                  </div>
                )}
                <div>
                  <label className="text-xs font-medium text-blue-700">Meeting With</label>
                  <p className="text-sm text-blue-900 font-medium mt-1">{appointment.meetingWith}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-blue-700">Role</label>
                    <p className="text-sm text-blue-900 mt-1">{appointment.meetingWithRole}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-blue-700">Department</label>
                    <p className="text-sm text-blue-900 mt-1">{appointment.meetingWithDepartment}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-gray-600">Assigned Staff</label>
            <p className="text-gray-900 mt-1">{appointment.staff}</p>
          </div>

          {appointment.type === 'online' && (
            <>
              {appointment.platform && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Platform</label>
                  <p className="text-gray-900 mt-1">{appointment.platform}</p>
                </div>
              )}
              {appointment.meetingLink && appointment.status === 'scheduled' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <label className="text-sm font-medium text-blue-900 flex items-center gap-2 mb-2">
                    <Video className="w-4 h-4" />
                    Meeting Link
                  </label>
                  <a
                    href={appointment.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-2 break-all"
                  >
                    {appointment.meetingLink}
                    <ExternalLink className="w-4 h-4 flex-shrink-0" />
                  </a>
                  <p className="text-xs text-blue-700 mt-2">Available 15 minutes before scheduled time</p>
                </div>
              )}
            </>
          )}

          {appointment.status === 'scheduled' && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Status Timeline</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-gray-900">Appointment Confirmed</span>
                </div>
                <div className="flex items-center gap-2 text-sm ml-1">
                  <div className="w-1 h-6 bg-gray-200"></div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                  <span className="text-gray-500">Awaiting Session</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer - Sticky */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 rounded-b-lg">
          <button
            onClick={onClose}
            className="w-full bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-3 rounded-lg transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function RequestRescheduleModal({
  appointment,
  userId,
  onClose,
  onSuccess,
}: {
  appointment: AppointmentSlot;
  userId: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [meetingWith, setMeetingWith] = useState('');
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [meetingLink, setMeetingLink] = useState(appointment.meetingLink || '');

  // Mock staff/faculty list (same as Schedule Appointment)
  const staffList = [
    { id: '1', name: 'Dr. Maria Santos', role: 'Academic Advisor', department: 'College of Information and Computing Sciences' },
    { id: '2', name: 'Prof. Juan Dela Cruz', role: 'Registrar', department: 'Registrar Office' },
    { id: '3', name: 'Dr. Roberto Garcia', role: 'Program Chair', department: 'Information Systems Department' },
    { id: '4', name: 'Ms. Ana Lopez', role: 'Enrollment Officer', department: 'Student Affairs Office' },
    { id: '5', name: 'Prof. Carmen Reyes', role: 'Dean', department: 'College of Information and Computing Sciences' },
  ];



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedStaff = staffList.find(s => s.id === meetingWith);

    // Update appointment in localStorage
    const appointmentsStr = localStorage.getItem(`appointments_${userId}`);
    const appointments: AppointmentSlot[] = appointmentsStr ? JSON.parse(appointmentsStr) : [];

    const updatedAppointments = appointments.map(apt => {
      if (apt.id === appointment.id) {
        return {
          ...apt,
          date: date,
          time: '',
          meetingWith: selectedStaff?.name || apt.meetingWith,
          meetingWithRole: selectedStaff?.role || apt.meetingWithRole,
          meetingWithDepartment: selectedStaff?.department || apt.meetingWithDepartment,
          staff: selectedStaff?.name || apt.staff,
          meetingLink: apt.type === 'online' ? meetingLink : apt.meetingLink,
        };
      }
      return apt;
    });

    localStorage.setItem(`appointments_${userId}`, JSON.stringify(updatedAppointments));

    onSuccess(`Appointment rescheduled to ${new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-[520px] w-full my-8 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-lg flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Reschedule Appointment</h2>
            <p className="text-sm text-gray-600 mt-1">Select a new date and time</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="px-6 py-6">
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700 mb-1">Current Appointment</p>
            <p className="font-medium text-blue-900">{appointment.service}</p>
            <p className="text-sm text-blue-800 mt-2">
              {new Date(appointment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
            <p className="text-sm text-blue-700 mt-1">With: {appointment.meetingWith}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Meeting With */}
            <div>
              <label htmlFor="meetingWith" className="block text-sm font-medium text-gray-700 mb-2">
                Reschedule With
              </label>
              <div className="relative">
                <select
                  id="meetingWith"
                  value={meetingWith}
                  onChange={(e) => {
                  setMeetingWith(e.target.value);
                }}
                  required
                  className="w-full px-4 py-3 pr-10 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent appearance-none cursor-pointer text-gray-900"
                >
                  <option value="">Select a staff member...</option>
                  {staffList.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name} - {staff.role}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
              {meetingWith && (
                <p className="text-xs text-gray-500 mt-1">
                  {staffList.find(s => s.id === meetingWith)?.department}
                </p>
              )}
            </div>

            {/* New Date */}
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Select New Date (Click to open calendar)
              </label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                }}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent cursor-pointer text-base"
              />
              <p className="text-xs text-gray-500 mt-1">Click the date field to open the calendar picker</p>
            </div>



            {/* Meeting Link for Online Appointments */}
            {appointment.type === 'online' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <label htmlFor="meetingLink" className="block text-sm font-medium text-blue-900 mb-2">
                  Meeting Link
                </label>
                <input
                  id="meetingLink"
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  className="w-full px-4 py-3 bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent text-gray-900"
                />
              </div>
            )}

            {/* Reason */}
            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Reschedule (Optional)
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
                placeholder="Brief explanation for rescheduling..."
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!meetingWith || !date}
                className="flex-1 bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-3 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Reschedule
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function CancelAppointmentModal({
  appointment,
  userId,
  userEmail,
  onClose,
  onSuccess,
}: {
  appointment: AppointmentSlot;
  userId: string;
  userEmail: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Load all appointments from localStorage
    const appointmentsStr = localStorage.getItem(`appointments_${userId}`);
    const allAppointments: AppointmentSlot[] = appointmentsStr ? JSON.parse(appointmentsStr) : [];

    // Find the appointment by id and verify it belongs to the logged-in user
    const appointmentIndex = allAppointments.findIndex(
      apt => apt.id === appointment.id && (!apt.userEmail || apt.userEmail === userEmail)
    );

    if (appointmentIndex === -1) {
      onSuccess('Error: Appointment not found or you do not have permission to cancel it.');
      onClose();
      return;
    }

    // Update the appointment status to 'cancelled'
    allAppointments[appointmentIndex] = {
      ...allAppointments[appointmentIndex],
      status: 'cancelled'
    };

    // Save updated appointments back to localStorage
    localStorage.setItem(`appointments_${userId}`, JSON.stringify(allAppointments));

    onSuccess('Appointment cancelled successfully.');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full my-8 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-lg">
          <h2 className="text-2xl font-bold text-gray-900">Cancel Appointment</h2>
          <p className="text-sm text-gray-600 mt-1">Submit a request to cancel your appointment</p>
        </div>

        <div className="px-6 py-6">
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm font-medium text-red-900 mb-1">{appointment.service}</p>
          <p className="text-sm text-red-700">
            {new Date(appointment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
          <p className="text-sm text-red-600 mt-2">Staff: {appointment.staff}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cancel-reason" className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Cancellation
            </label>
            <textarea
              id="cancel-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              placeholder="Please explain why you need to cancel this appointment..."
            />
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-xs text-yellow-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              Cancellation request will be reviewed by admin. Please cancel at least 24 hours in advance.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Keep Appointment
            </button>
            <button
              type="submit"
              className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Submit Cancellation
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}

function ManageAppointmentModal({
  appointment,
  userId,
  onClose,
  onSuccess,
}: {
  appointment: AppointmentSlot;
  userId: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [assignedStaff, setAssignedStaff] = useState(appointment.staff);
  const [date, setDate] = useState(appointment.date);
  const [notes, setNotes] = useState(appointment.notes || '');

  const staffMembers = [
    'Maria Santos',
    'Juan Dela Cruz',
    'Pedro Garcia',
    'Ana Lopez',
    'Carlos Reyes',
  ];

  const handleSave = () => {
    // Get all appointments from global storage
    const globalKey = 'global_appointments';
    const appointmentsStr = localStorage.getItem(globalKey);
    const allAppointments: AppointmentSlot[] = appointmentsStr ? JSON.parse(appointmentsStr) : [];
    
    let appointmentFound = false;
    const updatedAppointments = allAppointments.map(apt => {
      if (apt.id === appointment.id) {
        appointmentFound = true;
        return {
          ...apt,
          staff: assignedStaff,
          date: date,
          time: '',
          status: status,
          notes: notes,
          studentRequest: undefined
        };
      }
      return apt;
    });

    if (!appointmentFound) {
      updatedAppointments.push({
        ...appointment,
        staff: assignedStaff,
        date: date,
        time: time,
        status: status,
        notes: notes,
        studentRequest: undefined
      });
      localStorage.setItem(`show_appointment_samples_${userId}`, 'false');
    }

    localStorage.setItem(globalKey, JSON.stringify(updatedAppointments));
    
    // Also record in activity logs
    const logEntry = {
      id: Math.random().toString(36).substr(2, 9),
      action: 'Appointment Managed',
      details: `Admin updated appointment ${appointment.id}. Status changed to ${status}.`,
      type: 'status_change',
      ticketId: appointment.id,
      studentName: appointment.client,
      timestamp: new Date().toISOString(),
      user: 'Admin User'
    };
    const localLogsStr = localStorage.getItem('global_activity_logs');
    const localLogs = localLogsStr ? JSON.parse(localLogsStr) : [];
    localStorage.setItem('global_activity_logs', JSON.stringify([logEntry, ...localLogs].slice(0, 100)));

    onSuccess('Appointment updated successfully!');
    onClose();
  };

  const handleApproveRequest = () => {
    if (appointment.studentRequest?.type === 'reschedule') {
      setDate(appointment.studentRequest.requestedDate || appointment.date);
      setStatus('scheduled');
      onSuccess('Reschedule request approved successfully!');
    } else if (appointment.studentRequest?.type === 'cancel') {
      setStatus('cancelled');
      onSuccess('Cancellation request approved successfully!');
    }
  };

  const handleRejectRequest = () => {
    setStatus('scheduled');
    onSuccess('Student request rejected.');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full my-8">
        {/* Header */}
        <div className="bg-[#8B0000] text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings className="w-6 h-6" />
              <h2 className="text-2xl font-bold">Manage Appointment</h2>
            </div>
            <button
              onClick={onClose}
              className="hover:bg-white/20 p-2 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Student Request Alert */}
          {appointment.studentRequest && (
            <div className="bg-orange-50 border-l-4 border-orange-500 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <h3 className="font-semibold text-orange-900">
                      {appointment.studentRequest.type === 'reschedule'
                        ? 'Reschedule Request'
                        : 'Cancellation Request'}
                    </h3>
                  </div>
                  {appointment.studentRequest.type === 'reschedule' && (
                    <div className="text-sm text-orange-800 mb-2">
                      <p><strong>Requested Date:</strong> {new Date(appointment.studentRequest.requestedDate || '').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      <p><strong>Requested Time:</strong> {appointment.studentRequest.requestedTime}</p>
                    </div>
                  )}
                  <p className="text-sm text-orange-700">
                    <strong>Reason:</strong> {appointment.studentRequest.reason}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleApproveRequest}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve Request
                </button>
                <button
                  onClick={handleRejectRequest}
                  className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                  <X className="w-4 h-4" />
                  Reject Request
                </button>
              </div>
            </div>
          )}

          {/* Appointment Details */}
          <div className="bg-gray-50 rounded-lg p-5">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Appointment Details
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <label className="text-gray-600 font-medium">Student Name</label>
                <p className="text-gray-900 mt-1 font-semibold">{appointment.client}</p>
              </div>
              <div>
                <label className="text-gray-600 font-medium">Email Address</label>
                <p className="text-gray-900 mt-1">{appointment.userEmail}</p>
              </div>
              {appointment.studentNumber && (
                <div>
                  <label className="text-gray-600 font-medium">Student Number</label>
                  <p className="text-gray-900 mt-1">{appointment.studentNumber}</p>
                </div>
              )}
              {(appointment.service.toLowerCase().includes('consultation') || appointment.service.toLowerCase().includes('inquiry')) && (
                <div>
                  <label className="text-gray-600 font-medium">Meeting With</label>
                  <p className="text-gray-900 mt-1">{appointment.meetingWith}</p>
                </div>
              )}
              <div>
                <label className="text-gray-600 font-medium">Service Type</label>
                <p className="text-gray-900 mt-1">{appointment.service}</p>
              </div>
              {(appointment.service.toLowerCase().includes('consultation') || appointment.service.toLowerCase().includes('inquiry')) && (
                <div>
                  <label className="text-gray-600 font-medium">Role / Department</label>
                  <p className="text-gray-900 mt-1">{appointment.meetingWithRole} - {appointment.meetingWithDepartment}</p>
                </div>
              )}
              <div>
                <label className="text-gray-600 font-medium">Mode</label>
                <p className="text-gray-900 mt-1 flex items-center gap-2">
                  {appointment.type === 'online' ? (
                    <>
                      <Video className="w-4 h-4 text-blue-600" />
                      <span>Online {appointment.platform ? `(${appointment.platform})` : ''}</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-4 h-4 text-green-600" />
                      <span>Walk-in</span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Admin Controls */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Admin Controls</h3>

            {/* Reassign Staff */}
            <div>
              <label htmlFor="staff" className="block text-sm font-medium text-gray-700 mb-2">
                Reassign Staff
              </label>
              <select
                id="staff"
                value={assignedStaff}
                onChange={(e) => setAssignedStaff(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              >
                {staffMembers.map((staff) => (
                  <option key={staff} value={staff}>
                    {staff}
                  </option>
                ))}
              </select>
            </div>

            {/* Adjust Schedule */}
            <div className="grid grid-cols-1">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                  Adjust Date
                </label>
                <input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
                />
              </div>
            </div>

            {/* Update Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Update Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              >
                <option value="scheduled">Scheduled</option>
                <option value="pending-approval">Pending Approval</option>
                <option value="reschedule-requested">Reschedule Requested</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
                placeholder="Add admin notes about this appointment..."
              />
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-[#8B0000] hover:bg-[#A00000] text-white rounded-lg transition-colors font-medium"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

