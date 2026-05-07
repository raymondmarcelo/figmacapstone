import { useState, useEffect } from 'react';
import { User, Mail, Save, Users, CheckCircle, XCircle, Settings, Shield, ChevronDown } from 'lucide-react';

interface UserSettingsProps {
  user: any;
}

interface RolePermissions {
  [key: string]: {
    label: string;
    description: string;
    enabled: boolean;
  };
}

export function UserSettings({ user }: UserSettingsProps) {
  const [name, setName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [department, setDepartment] = useState('Information Systems');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [activeRoleTab, setActiveRoleTab] = useState<'staff' | 'student'>('staff');

  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'student';

  // Load saved settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem(`user_settings_${user?.id}`);
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setName(settings.name || user?.user_metadata?.name || '');
      setStudentNumber(settings.studentNumber || '');
      setDepartment(settings.department || 'Information Systems');
    } else {
      setName(user?.user_metadata?.name || '');
    }
  }, [user?.id, user?.user_metadata?.name]);

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${month} ${day}, ${year} at ${time}`;
  };

  // Staff Permissions
  const [staffPermissions, setStaffPermissions] = useState<RolePermissions>({
    acceptRequests: {
      label: 'Accept Service Requests',
      description: 'Allow staff to accept and claim incoming service requests',
      enabled: true,
    },
    processRequests: {
      label: 'Process Requests',
      description: 'Allow staff to update status and work on assigned requests',
      enabled: true,
    },
    manageQueue: {
      label: 'Manage Queue',
      description: 'Allow staff to call next client and manage queue flow',
      enabled: true,
    },
    viewReports: {
      label: 'View Performance Reports',
      description: 'Allow staff to view their own performance metrics',
      enabled: true,
    },
    reassignRequests: {
      label: 'Reassign Requests',
      description: 'Allow staff to reassign requests to other staff members',
      enabled: false,
    },
    cancelRequests: {
      label: 'Cancel Requests',
      description: 'Allow staff to cancel service requests',
      enabled: false,
    },
  });

  // Student Permissions
  const [studentPermissions, setStudentPermissions] = useState<RolePermissions>({
    submitRequests: {
      label: 'Submit Service Requests',
      description: 'Allow students to create and submit new service requests',
      enabled: true,
    },
    viewOwnRequests: {
      label: 'View Own Requests',
      description: 'Allow students to view their submitted requests',
      enabled: true,
    },
    trackStatus: {
      label: 'Track Request Status',
      description: 'Allow students to track the status of their requests in real-time',
      enabled: true,
    },
    scheduleAppointments: {
      label: 'Schedule Appointments',
      description: 'Allow students to book appointments for services',
      enabled: true,
    },
    requestReschedule: {
      label: 'Request Reschedule',
      description: 'Allow students to request appointment reschedules',
      enabled: true,
    },
    cancelAppointments: {
      label: 'Cancel Appointments',
      description: 'Allow students to request appointment cancellations',
      enabled: true,
    },
    viewDocuments: {
      label: 'View Documents',
      description: 'Allow students to view and download their processed documents',
      enabled: true,
    },
  });


  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    // Save to localStorage
    const settings = {
      name,
      studentNumber,
      department
    };
    localStorage.setItem(`user_settings_${user?.id}`, JSON.stringify(settings));

    // Also update the user name in the main user object if needed
    if (user?.user_metadata) {
      user.user_metadata.name = name;
    }

    setTimeout(() => {
      setSaving(false);
      setMessage('Profile settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    }, 1000);
  };

  const toggleStaffPermission = (key: string) => {
    setStaffPermissions(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        enabled: !prev[key].enabled,
      },
    }));
  };

  const toggleStudentPermission = (key: string) => {
    setStudentPermissions(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        enabled: !prev[key].enabled,
      },
    }));
  };

  const handleSavePermissions = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setMessage('This is a preview - permissions are not saved in this demo');
      setTimeout(() => setMessage(''), 3000);
    }, 500);
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Settings</h2>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Profile Information</h3>

        <form onSubmit={handleSave} className="space-y-6">
          {message && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              {message}
            </div>
          )}

          <div>
            <label htmlFor="name" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4" />
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
              placeholder="Your full name"
            />
          </div>

          {isStudent && (
            <>
              <div>
                <label htmlFor="studentNumber" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4" />
                  Student Number
                </label>
                <input
                  id="studentNumber"
                  type="text"
                  value={studentNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
                    if (value.length <= 10) {
                      setStudentNumber(value);
                    }
                  }}
                  maxLength={10}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent"
                  placeholder="Enter 10-digit student number"
                />
                <p className="text-xs text-gray-500 mt-1">Numbers only, maximum 10 digits</p>
              </div>

              <div>
                <label htmlFor="department" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Shield className="w-4 h-4" />
                  Department
                </label>
                <div className="relative">
                  <select
                    id="department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-4 py-2 pr-10 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent appearance-none cursor-pointer"
                  >
                    <option value="Information Systems">Information Systems</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Computer Science">Computer Science</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </>
          )}

          <div>
            <label htmlFor="email" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Mail className="w-4 h-4" />
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
            />
            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Account Information</h3>

        <div className="space-y-4">
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-sm text-gray-600">Role</span>
            <span className={`text-sm font-medium ${
              user?.role === 'admin' ? 'text-yellow-700' :
              user?.role === 'staff' ? 'text-blue-700' :
              user?.role === 'parent' ? 'text-purple-700' :
              'text-green-700'
            }`}>
              {user?.role === 'admin' ? 'Admin' :
               user?.role === 'staff' ? 'Staff' :
               user?.role === 'parent' ? 'Parent' :
               'Student'}
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-sm text-gray-600">Last Sign In</span>
            <span className="text-sm text-gray-900">
              {user?.last_sign_in_at ? formatDateTime(user.last_sign_in_at) : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-sm text-gray-600">Last Activity</span>
            <span className="text-sm text-gray-900">
              {formatDateTime(new Date().toISOString())}
            </span>
          </div>
          {user?.role === 'admin' && (
            <div className="flex justify-between py-3">
              <span className="text-sm text-gray-600">Assigned Requests</span>
              <span className="text-sm font-semibold text-[#8B0000]">12 active</span>
            </div>
          )}
        </div>
      </div>

      {/* Role Permissions Management - Admin Only */}
      {isAdmin && (
        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <div className="flex items-center gap-3 mb-6">
            <Settings className="w-6 h-6 text-[#8B0000]" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">Role Permissions Management</h3>
              <p className="text-sm text-gray-600">Configure system permissions for different user roles</p>
            </div>
          </div>

          {/* Role Tabs */}
          <div className="border-b border-gray-200 mb-6">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveRoleTab('staff')}
                className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                  activeRoleTab === 'staff'
                    ? 'text-[#8B0000] border-[#8B0000]'
                    : 'text-gray-600 border-transparent hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Staff Permissions
                </div>
              </button>
              <button
                onClick={() => setActiveRoleTab('student')}
                className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                  activeRoleTab === 'student'
                    ? 'text-[#8B0000] border-[#8B0000]'
                    : 'text-gray-600 border-transparent hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Student Permissions
                </div>
              </button>
            </div>
          </div>

          {/* Staff Permissions */}
          {activeRoleTab === 'staff' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-900">
                  <strong>Staff Role:</strong> Staff members handle service requests, manage queue flow, and provide frontline services to students.
                </p>
              </div>
              {Object.entries(staffPermissions).map(([key, permission]) => (
                <div
                  key={key}
                  className="flex items-start justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {permission.enabled ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-gray-400" />
                      )}
                      <h4 className="font-semibold text-gray-900">{permission.label}</h4>
                    </div>
                    <p className="text-sm text-gray-600 ml-7">{permission.description}</p>
                  </div>
                  <button
                    onClick={() => toggleStaffPermission(key)}
                    className={`ml-4 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      permission.enabled
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    {permission.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Student Permissions */}
          {activeRoleTab === 'student' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-900">
                  <strong>Student Role:</strong> Students submit service requests, track their progress, and schedule appointments for college services.
                </p>
              </div>
              {Object.entries(studentPermissions).map(([key, permission]) => (
                <div
                  key={key}
                  className="flex items-start justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {permission.enabled ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-gray-400" />
                      )}
                      <h4 className="font-semibold text-gray-900">{permission.label}</h4>
                    </div>
                    <p className="text-sm text-gray-600 ml-7">{permission.description}</p>
                  </div>
                  <button
                    onClick={() => toggleStudentPermission(key)}
                    className={`ml-4 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      permission.enabled
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    {permission.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          )}


          {/* Save Permissions Button */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Changes will affect all users with the selected role
              </p>
              <button
                onClick={handleSavePermissions}
                disabled={saving}
                className="flex items-center gap-2 bg-[#8B0000] hover:bg-[#A00000] text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Permissions'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
