import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Plus, Clock, CheckCircle, Calendar, TrendingUp, Upload, Info, Video, MapPin, X, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { projectId } from '../../../utils/supabase/info';
import { TicketType, CreateServiceRequestModal, ScheduleAppointmentModal } from '../components/ServiceModals';

interface StudentDashboardProps {
  accessToken: string;
  userId: string;
  userName: string;
  userEmail: string;
  serviceMode?: 'online' | 'face-to-face';
}

export function StudentDashboard({ accessToken, userId, userName, userEmail, serviceMode = 'face-to-face' }: StudentDashboardProps) {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [lastQueueNumber, setLastQueueNumber] = useState<number | null>(null);
  const [displayName, setDisplayName] = useState(userName);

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

  // Load user name from localStorage settings
  useEffect(() => {
    const savedSettings = localStorage.getItem(`user_settings_${userId}`);
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      if (settings.name) {
        setDisplayName(settings.name);
      }
    }
  }, [userId]);

  const fetchTickets = async () => {
    try {
      // Load local tickets from shared localStorage
      const localTicketsStr = localStorage.getItem('tickets');
      const localTickets: TicketType[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];
      
      // Filter for this student
      const studentTickets = localTickets.filter(t => t.userId === userId);

      // Check if we should show sample data (flag in localStorage)
      const showSamples = localStorage.getItem(`show_samples_${userId}`) !== 'false';

      // If there are local tickets, always show them (no samples)
      if (studentTickets.length > 0) {
        setTickets(studentTickets);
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
                userName: userName,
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
                userName: userName,
                createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                queueNumber: 1032
              },
              {
                id: 'sample-3',
                title: 'Student ID Replacement',
                description: 'Lost my student ID, need replacement',
                priority: 'low',
                status: 'resolved',
                userId: userId,
                userName: userName,
                createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
                queueNumber: 1018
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
              userName: userName,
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
              userName: userName,
              createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1032
            },
            {
              id: 'sample-3',
              title: 'Student ID Replacement',
              description: 'Lost my student ID, need replacement',
              priority: 'low',
              status: 'resolved',
              userId: userId,
              userName: userName,
              createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1018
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
              userName: userName,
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
              userName: userName,
              createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1032
            },
            {
              id: 'sample-3',
              title: 'Student ID Replacement',
              description: 'Lost my student ID, need replacement',
              priority: 'low',
              status: 'resolved',
              userId: userId,
              userName: userName,
              createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
              queueNumber: 1018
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

  const recentTickets = tickets.slice(0, 5);

  return (
    <div>
      {userEmail === 'f2f@gmail.com' ? (
        <KioskView
          onServiceRequest={() => setShowCreateModal(true)}
          onScheduleAppointment={() => setShowAppointmentModal(true)}
          successMessage={successMessage}
          queueNumber={lastQueueNumber}
        />
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Welcome, {displayName}!</h2>
            <p className="text-gray-600 mt-1">Manage your service requests and appointments</p>
          </div>

          {successMessage && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              {successMessage}
            </div>
          )}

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
                  <p className="text-gray-600">No service requests yet</p>
                  <p className="text-sm text-gray-500 mt-2">Your recent requests will appear here</p>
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
                            {ticket.serviceMode === 'face-to-face' ? (
                              <span className="px-2 py-0.5 bg-[#8B0000] text-white rounded text-xs font-bold flex items-center gap-1">
                                QUEUE NO: #{ticket.queueNumber}
                              </span>
                            ) : (
                              <span className="font-medium text-[#8B0000]">#{ticket.queueNumber}</span>
                            )}
                            <span className="font-medium text-gray-900">{ticket.title}</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                            {ticket.description}
                          </p>
                          <div className="flex items-center gap-3 text-xs">
                            <span className={`px-2 py-1 rounded-full font-medium ${
                              ticket.status === 'ready' ? 'bg-green-100 text-green-800 border border-green-200 shadow-sm animate-pulse' :
                              ticket.status === 'open' ? 'bg-blue-100 text-blue-800' :
                              ticket.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                              ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                              ticket.status === 'closed' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {ticket.status === 'ready' ? '📍 Ready for Collection' : 
                               ticket.status === 'open' ? 'For Approval' :
                               ticket.status === 'in-progress' ? 'In Progress' :
                               ticket.status === 'resolved' ? 'Completed' :
                               ticket.status === 'closed' ? 'Rejected' :
                               ticket.status}
                            </span>
                            <span className="text-gray-500">•</span>
                            <span className="text-gray-500">{formatDate(ticket.createdAt)}</span>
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
        </>
      )}

      {showCreateModal && (
        <CreateServiceRequestModal
          accessToken={accessToken}
          userId={userId}
          userName={userName}
          userEmail={userEmail}
          onClose={() => setShowCreateModal(false)}
          onSuccess={(newTicket) => {
            localStorage.setItem(`show_samples_${userId}`, 'false');
            const localTicketsStr = localStorage.getItem('tickets');
            const localTickets: TicketType[] = localTicketsStr ? JSON.parse(localTicketsStr) : [];
            localTickets.unshift(newTicket);
            localStorage.setItem('tickets', JSON.stringify(localTickets));
            setTickets([newTicket, ...tickets.slice(0, 4)]);
            setShowCreateModal(false);
            setLastQueueNumber(newTicket.queueNumber);
            setSuccessMessage('Service request created successfully!');
            setTimeout(() => setSuccessMessage(''), 5000);
          }}
        />
      )}

      {showAppointmentModal && (
        <ScheduleAppointmentModal
          accessToken={accessToken}
          userName={userName}
          userId={userId}
          userEmail={userEmail}
          onClose={() => setShowAppointmentModal(false)}
          onSuccess={() => {
            setShowAppointmentModal(false);
            setLastQueueNumber(null);
            setSuccessMessage('Appointment request submitted! Awaiting approval.');
            setTimeout(() => {
              setSuccessMessage('');
            }, 5000);
          }}
        />
      )}
    </div>
  );
}

function KioskView({ onServiceRequest, onScheduleAppointment, successMessage, queueNumber }: any) {
  return (
    <div className="max-w-4xl mx-auto py-12 text-center">
      <div className="mb-12">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">UST-CICS Office Kiosk</h1>
        <p className="text-2xl text-gray-600">Please select a service to begin</p>
      </div>

      {successMessage && (
        <div className="mb-12 bg-white border-2 border-green-200 p-12 rounded-3xl shadow-2xl animate-in fade-in zoom-in duration-500">
          <div className="bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2 className="text-4xl font-bold text-green-800 mb-4">{successMessage}</h2>
          {queueNumber && (
            <div className="mt-8 p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-[#8B0000]">
              <p className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-2">Your Queue Number</p>
              <p className="text-8xl font-black text-[#8B0000]">#{queueNumber}</p>
              <p className="text-sm text-gray-500 mt-4 font-medium">Please wait for your number to be called on the office display.</p>
            </div>
          )}
          <div className="mt-10 flex items-center justify-center gap-3 text-gray-500 italic">
            <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
            <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            <p className="text-lg">This screen will reset in a few seconds...</p>
          </div>
        </div>
      )}

      {!successMessage && (
        <div className="flex flex-wrap justify-center gap-8 px-4">
          <button
            onClick={onServiceRequest}
            className="group bg-white p-12 rounded-[40px] shadow-xl border-4 border-transparent hover:border-[#8B0000] transition-all hover:scale-[1.05] active:scale-95 flex flex-col items-center gap-8 text-left max-w-sm w-full"
          >
            <div className="bg-red-100 p-10 rounded-3xl group-hover:bg-[#8B0000] transition-colors">
              <Plus className="w-20 h-20 text-[#8B0000] group-hover:text-white" />
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">Request Service</h3>
              <p className="text-lg text-gray-600 leading-relaxed">
                Documents, transcript requests,<br />or general inquiries
              </p>
            </div>
          </button>

          <button
            onClick={onScheduleAppointment}
            className="group bg-white p-12 rounded-[40px] shadow-xl border-4 border-transparent hover:border-blue-600 transition-all hover:scale-[1.05] active:scale-95 flex flex-col items-center gap-8 text-left max-w-sm w-full"
          >
            <div className="bg-blue-100 p-10 rounded-3xl group-hover:bg-blue-600 transition-colors">
              <Calendar className="w-20 h-20 text-blue-600 group-hover:text-white" />
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">Schedule Appointment</h3>
              <p className="text-lg text-gray-600 leading-relaxed">
                Consultation with faculty,<br />advisors, or staff members
              </p>
            </div>
          </button>
        </div>
      )}

      <div className="mt-24 p-8 bg-gray-100/50 rounded-2xl border border-gray-200 inline-block">
        <div className="flex items-center gap-4 text-gray-500">
          <Info className="w-6 h-6" />
          <p className="text-lg">Students: Please prepare your Student ID before starting.</p>
        </div>
      </div>
    </div>
  );
}
