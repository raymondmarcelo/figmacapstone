import { useState, useEffect } from 'react';
import { Shield, Mail, UserPlus, Trash2, Edit2, CheckCircle, X, ShieldAlert, ShieldCheck, User, Users } from 'lucide-react';

interface UserRole {
  email: string;
  role: 'admin' | 'staff' | 'student';
  assignedAt: string;
}

export function RoleManagement() {
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'staff' | 'student'>('student');
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  // Load user roles from localStorage
  useEffect(() => {
    const savedRoles = localStorage.getItem('user_role_mappings');
    if (savedRoles) {
      const parsed = JSON.parse(savedRoles);
      setUserRoles(parsed.filter((ur: any) => ur.role !== 'parent'));
    } else {
      // Default roles if none exist
      const defaultRoles: UserRole[] = [
        { email: 'admin@gmail.com', role: 'admin', assignedAt: new Date().toISOString() },
        { email: 'staff@gmail.com', role: 'staff', assignedAt: new Date().toISOString() },
        { email: 'student@gmail.com', role: 'student', assignedAt: new Date().toISOString() },
        { email: 'f2f@gmail.com', role: 'student', assignedAt: new Date().toISOString() },
      ];
      setUserRoles(defaultRoles);
      localStorage.setItem('user_role_mappings', JSON.stringify(defaultRoles));
    }
  }, []);

  const saveRoles = (roles: UserRole[]) => {
    setUserRoles(roles);
    localStorage.setItem('user_role_mappings', JSON.stringify(roles));
  };

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!newEmail) {
      setError('Email is required');
      return;
    }

    if (userRoles.find(ur => ur.email === newEmail)) {
      setError('This email already has a role assigned');
      return;
    }

    const newUserRole: UserRole = {
      email: newEmail,
      role: newRole,
      assignedAt: new Date().toISOString(),
    };

    const updatedRoles = [newUserRole, ...userRoles];
    saveRoles(updatedRoles);
    setNewEmail('');
    setSuccessMessage(`Role '${newRole}' assigned to ${newEmail} successfully!`);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleDeleteRole = (email: string) => {
    if (email === 'admin@gmail.com') {
      setError('Cannot remove the primary admin role');
      setTimeout(() => setError(''), 3000);
      return;
    }
    const updatedRoles = userRoles.filter(ur => ur.email !== email);
    saveRoles(updatedRoles);
    setSuccessMessage('Role assignment removed successfully');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <ShieldAlert className="w-4 h-4 text-red-600" />;
      case 'staff': return <ShieldCheck className="w-4 h-4 text-blue-600" />;
      case 'student': return <User className="w-4 h-4 text-green-600" />;
      default: return <Shield className="w-4 h-4 text-gray-600" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800 border-red-200';
      case 'staff': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'student': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Role Management</h1>
        <p className="text-gray-600 mt-2">Manage user permissions and roles by email address, similar to server roles.</p>
      </div>

      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle className="w-4 h-4" />
          {successMessage}
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <ShieldAlert className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Role Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 sticky top-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-[#8B0000]/10 p-2 rounded-lg">
                <UserPlus className="w-5 h-5 text-[#8B0000]" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Assign New Role</h2>
            </div>

            <form onSubmit={handleAddRole} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8B0000] focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Role
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {(['admin', 'staff', 'student'] as const).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setNewRole(role)}
                      className={`px-3 py-2 text-sm rounded-lg border transition-all flex items-center gap-2 ${
                        newRole === role
                          ? 'bg-[#8B0000] text-white border-[#8B0000] shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-[#8B0000]/30 hover:bg-red-50'
                      }`}
                    >
                      {getRoleIcon(role)}
                      <span className="capitalize">{role}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#8B0000] text-white py-2.5 rounded-lg font-semibold hover:bg-[#A00000] transition-colors flex items-center justify-center gap-2 mt-4"
              >
                <Shield className="w-4 h-4" />
                Assign Role
              </button>
            </form>
          </div>
        </div>

        {/* Roles List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Assigned Roles</h2>
              <span className="text-sm text-gray-500 font-medium">{userRoles.length} users mapped</span>
            </div>

            <div className="divide-y divide-gray-50">
              {userRoles.length === 0 ? (
                <div className="p-12 text-center">
                  <Shield className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-500">No role assignments found.</p>
                </div>
              ) : (
                userRoles.map((ur) => (
                  <div key={ur.email} className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className={`p-2.5 rounded-full ${getRoleBadgeColor(ur.role).split(' ')[0]}`}>
                        {getRoleIcon(ur.role)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{ur.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getRoleBadgeColor(ur.role)}`}>
                            {ur.role}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            Added {new Date(ur.assignedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteRole(ur.email)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      title="Remove Role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
            <ShieldAlert className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-blue-900">Role Hierarchy & Permissions</p>
              <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                Admins have full access to TRAIL Control Tower. Staff can manage queues and requests. 
                Students and Parents can submit and track their specific tickets. All changes are synced across sessions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
