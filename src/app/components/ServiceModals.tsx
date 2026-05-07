import { useState, useEffect } from 'react';
import { CheckCircle, Plus, Calendar, Upload, Info, ChevronDown, X } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';

export interface TicketType {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'ready' | 'resolved' | 'closed';
  userId: string;
  userName: string;
  userEmail: string;
  studentNumber?: string;
  serviceMode: 'online' | 'face-to-face';
  createdAt: string;
  queueNumber: number;
}

interface CreateServiceRequestModalProps {
  accessToken: string;
  userId: string;
  userName: string;
  userEmail: string;
  isAdmin?: boolean;
  onClose: () => void;
  onSuccess: (newTicket: TicketType) => void;
}

export function CreateServiceRequestModal({ accessToken, userId, userName, userEmail, isAdmin, onClose, onSuccess }: CreateServiceRequestModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [requestType, setRequestType] = useState('Document Request');
  const [documentType, setDocumentType] = useState('Transcript of Records');
  const [serviceMode] = useState<'online' | 'face-to-face'>(
    userEmail === 'f2f@gmail.com' ? 'face-to-face' : 'online'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate successful creation
    setTimeout(() => {
      const finalTitle = title;
      const finalUserName = (userEmail === 'f2f@gmail.com' || (isAdmin && firstName)) ? `${firstName} ${lastName}` : userName;
      
      const newTicket: TicketType = {
        id: `new-${Date.now()}`,
        title: finalTitle,
        description: description,
        priority: 'medium',
        status: 'open',
        userId: userId,
        userName: finalUserName,
        userEmail: (userEmail === 'f2f@gmail.com' || (isAdmin && studentEmail)) ? studentEmail : userEmail,
        studentNumber: (userEmail === 'f2f@gmail.com' || (isAdmin && studentNumber)) ? studentNumber : undefined,
        serviceMode: serviceMode,
        createdAt: new Date().toISOString(),
        queueNumber: serviceMode === 'face-to-face' ? Math.floor(1000 + Math.random() * 9000) : 0,
      };

      // Create notification for the new request
      const notification = {
        id: `notif-${Date.now()}`,
        title: 'Request Submitted',
        message: `Your request "${title}" has been submitted successfully`,
        time: 'Just now',
        unread: true
      };
      const existingNotifsStr = localStorage.getItem(`notifications_${userId}`);
      const existingNotifs = existingNotifsStr ? JSON.parse(existingNotifsStr) : [];
      existingNotifs.unshift(notification);
      localStorage.setItem(`notifications_${userId}`, JSON.stringify(existingNotifs));

      setLoading(false);
      onSuccess(newTicket);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create Service Request</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {(userEmail === 'f2f@gmail.com' || isAdmin) && (
            <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-gray-100">
              <div className="col-span-2">
                <p className="text-xs font-bold text-[#8B0000] uppercase tracking-wider mb-2">
                  {isAdmin ? 'Requesting For (Student Details)' : 'Walk-in Student Details'}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Juan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Dela Cruz"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Student Number</label>
                <input
                  type="text"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="2021123456 (10 digits)"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="juan.delacruz@ust.edu.ph"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="requestType" className="block text-sm font-medium text-gray-700 mb-2">
              Request Type
            </label>
            <div className="relative">
              <select
                id="requestType"
                value={requestType}
                onChange={(e) => setRequestType(e.target.value)}
                className="w-full px-4 py-3 pr-10 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-[#8B0000] appearance-none cursor-pointer transition-all text-gray-900"
              >
                <option value="Document Request">Document Request</option>
                <option value="General Inquiry">General Inquiry</option>
                <option value="Dean/Regent Signature/Approval">Dean/Regent Signature/Approval</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {requestType === 'Document Request' && (
            <div>
              <label htmlFor="documentType" className="block text-sm font-medium text-gray-700 mb-2">
                Document Type
              </label>
              <div className="relative">
                <select
                  id="documentType"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full px-4 py-3 pr-10 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-[#8B0000] appearance-none cursor-pointer transition-all text-gray-900"
                >
                  <option value="Transcript of Records">Transcript of Records</option>
                  <option value="Certificate of Grades">Certificate of Grades</option>
                  <option value="Clearance">Clearance</option>
                  <option value="Good Moral">Good Moral</option>
                  <option value="Other">Other</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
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
  accessToken: string;
  userName: string;
  userId: string;
  userEmail: string;
  isAdmin?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ScheduleAppointmentModal({ accessToken, userName, userId, userEmail, isAdmin, onClose, onSuccess }: ScheduleAppointmentModalProps) {
  const [type, setType] = useState<'walk-in' | 'online'>('walk-in');
  const [platform, setPlatform] = useState('Google Meet');
  const [meetingLink, setMeetingLink] = useState('');
  const [meetingWith, setMeetingWith] = useState('');
  const [date, setDate] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const staffList = [
    { id: '1', name: 'Dr. Maria Santos', role: 'Academic Advisor', department: 'College of Information and Computing Sciences' },
    { id: '2', name: 'Prof. Juan Dela Cruz', role: 'Registrar', department: 'Registrar Office' },
    { id: '3', name: 'Dr. Roberto Garcia', role: 'Program Chair', department: 'Information Systems Department' },
    { id: '4', name: 'Ms. Ana Lopez', role: 'Enrollment Officer', department: 'Student Affairs Office' },
    { id: '5', name: 'Prof. Carmen Reyes', role: 'Dean', department: 'College of Information and Computing Sciences' },
  ];

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 10);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 200);
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const selectedStaff = staffList.find(s => s.id === meetingWith);

    setTimeout(() => {
      const finalUserName = (userEmail === 'f2f@gmail.com' || (isAdmin && firstName)) ? `${firstName} ${lastName}` : userName;
      const newAppointment = {
        id: `apt-${Date.now()}`,
        title: `Academic Consultation with ${selectedStaff?.name || 'Staff'}`,
        date: date,
        time: '',
        type: type,
        client: finalUserName,
        userEmail: (userEmail === 'f2f@gmail.com' || (isAdmin && studentEmail)) ? studentEmail : userEmail,
        studentNumber: (userEmail === 'f2f@gmail.com' || (isAdmin && studentNumber)) ? studentNumber : undefined,
        service: 'Academic Consultation',
        status: 'pending-approval' as const,
        staff: selectedStaff?.name || 'Unassigned',
        meetingWith: selectedStaff?.name || 'Unassigned',
        meetingWithRole: selectedStaff?.role || '',
        meetingWithDepartment: selectedStaff?.department || '',
        platform: type === 'online' ? platform : undefined,
        meetingLink: type === 'online' ? (meetingLink || `https://meet.google.com/${Math.random().toString(36).substring(7)}`) : undefined,
        notes: notes || undefined
      };

      const storageKey = 'global_appointments';
      const existingAppointmentsStr = localStorage.getItem(storageKey);
      const existingAppointments = existingAppointmentsStr ? JSON.parse(existingAppointmentsStr) : [];
      const updatedAppointments = [newAppointment, ...existingAppointments];
      localStorage.setItem(storageKey, JSON.stringify(updatedAppointments));

      localStorage.setItem(`show_appointment_samples_${userId}`, 'false');

      const notification = {
        id: `notif-${Date.now()}`,
        title: 'Appointment Scheduled',
        message: `Your appointment with ${selectedStaff?.name || 'staff'} on ${date} has been scheduled`,
        time: 'Just now',
        unread: true
      };
      const existingNotifsStr = localStorage.getItem(`notifications_${userId}`);
      const existingNotifs = existingNotifsStr ? JSON.parse(existingNotifsStr) : [];
      existingNotifs.unshift(notification);
      localStorage.setItem(`notifications_${userId}`, JSON.stringify(existingNotifs));

      setLoading(false);
      onSuccess();
    }, 800);
  };

  return (
    <div
      onClick={handleOverlayClick}
      className={`fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`bg-white rounded-xl shadow-2xl w-full max-w-[520px] p-6 max-h-[90vh] overflow-y-auto transition-all duration-300 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Schedule Appointment</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            type="button"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {(userEmail === 'f2f@gmail.com' || isAdmin) && (
            <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-gray-100">
              <div className="col-span-2">
                <p className="text-xs font-bold text-[#8B0000] uppercase tracking-wider mb-2">
                  {isAdmin ? 'Requesting For (Student Details)' : 'Walk-in Student Details'}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Juan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Dela Cruz"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Student Number</label>
                <input
                  type="text"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="2021123456 (10 digits)"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="juan.delacruz@ust.edu.ph"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="meetingWith" className="block text-sm font-medium text-gray-700 mb-2">
              Meeting With
            </label>
            <div className="relative">
              <select
                id="meetingWith"
                value={meetingWith}
                onChange={(e) => {
                  setMeetingWith(e.target.value);
                }}
                required
                className="w-full px-4 py-3 pr-10 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-[#8B0000] appearance-none cursor-pointer transition-all text-gray-900"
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

          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Select Date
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
          </div>

          {(!meetingWith || !date) && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                Please select a staff member and date to proceed.
              </p>
            </div>
          )}

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent resize-none"
              placeholder="Any specific concerns or requirements..."
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Pending Admin Approval</p>
                <p className="text-sm text-blue-700 mt-1">
                  Your appointment request will be reviewed by an administrator. You will be notified once confirmed.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !meetingWith || !date}
              className="flex-1 bg-[#8B0000] hover:bg-[#A00000] text-white px-4 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
