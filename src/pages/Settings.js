import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield, 
  Palette,
  Crown,
  Key,
  Plus,
  Edit3,
  Trash2,
  Save,
  X,
  Users,
  Lock,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [editingPermission, setEditingPermission] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [permissionTypes, setPermissionTypes] = useState([]);

  const API_BASE_URL = 'https://supplierportalapi-f7g7dya7cjd9hnfm.germanywestcentral-01.azurewebsites.net/index.html';

  // API Functions
  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/Role`);
      const data = await response.json();
      setRoles(data);
    } catch (error) {
      console.error('Error fetching roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/Permission`);
      const data = await response.json();
      setPermissions(data);
    } catch (error) {
      console.error('Error fetching permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissionTypes = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/Permission/types`);
      const data = await response.json();
      setPermissionTypes(data.types || []);
    } catch (error) {
      console.error('Error fetching permission types:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/Application`);
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'roles') {
      fetchRoles();
      fetchPermissions();
    } else if (activeTab === 'permissions') {
      fetchPermissions();
      fetchPermissionTypes();
      fetchApplications();
    }
  }, [activeTab]);

  // Role Management Functions
  const handleSaveRole = async (roleData) => {
    try {
      const url = editingRole 
        ? `${API_BASE_URL}/Role/${editingRole.roleId}`
        : `${API_BASE_URL}/Role`;
      
      const method = editingRole ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roleData)
      });

      if (response.ok) {
        fetchRoles();
        setShowRoleModal(false);
        setEditingRole(null);
      }
    } catch (error) {
      console.error('Error saving role:', error);
    }
  };

  const handleDeleteRole = async (roleId) => {
    if (window.confirm('Bu rolü silmek istediğinizden emin misiniz?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/Role/${roleId}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          fetchRoles();
        }
      } catch (error) {
        console.error('Error deleting role:', error);
      }
    }
  };

  // Permission Management Functions
  const handleSavePermission = async (permissionData) => {
    try {
      const url = editingPermission 
        ? `${API_BASE_URL}/Permission/${editingPermission.permissionId}`
        : `${API_BASE_URL}/Permission`;
      
      const method = editingPermission ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(permissionData)
      });

      if (response.ok) {
        fetchPermissions();
        setShowPermissionModal(false);
        setEditingPermission(null);
      }
    } catch (error) {
      console.error('Error saving permission:', error);
    }
  };

  const handleDeletePermission = async (permissionId) => {
    if (window.confirm('Bu izni silmek istediğinizden emin misiniz?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/Permission/${permissionId}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          fetchPermissions();
        }
      } catch (error) {
        console.error('Error deleting permission:', error);
      }
    }
  };

  // Render Functions
  const renderOverview = () => (
    <div className="bg-white rounded-xl border shadow-sm p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
              <User size={24} className="text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold">Profile Settings</h3>
          </div>
          <p className="text-gray-600 mb-4">Update your personal information</p>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            Edit Profile →
          </button>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
              <Bell size={24} className="text-green-600" />
            </div>
            <h3 className="text-lg font-semibold">Notifications</h3>
          </div>
          <p className="text-gray-600 mb-4">Configure notification preferences</p>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            Manage →
          </button>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow"
             onClick={() => setActiveTab('roles')}>
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
              <Crown size={24} className="text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold">Role Management</h3>
          </div>
          <p className="text-gray-600 mb-4">Manage user roles and assignments</p>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            Manage Roles →
          </button>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow"
             onClick={() => setActiveTab('permissions')}>
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mr-4">
              <Key size={24} className="text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold">Permission Management</h3>
          </div>
          <p className="text-gray-600 mb-4">Configure system permissions</p>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            Manage Permissions →
          </button>
        </div>
      </div>
    </div>
  );

  const renderRoles = () => (
    <div className="bg-white rounded-xl border shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold">Role Management</h2>
            <p className="text-gray-600">Manage system roles and their permissions</p>
          </div>
          <button
            onClick={() => {
              setEditingRole(null);
              setShowRoleModal(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus size={16} />
            Add Role
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search roles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead className="bg-gray-50">
              <tr>
                <th className="w-1/4 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Role</th>
                <th className="w-2/5 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Description</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Users</th>
                <th className="w-1/6 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Permissions</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center">
                    <Loader2 size={20} className="animate-spin mx-auto" />
                  </td>
                </tr>
              ) : (
                roles
                  .filter(role => 
                    role.roleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    role.description?.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((role) => (
                    <tr key={role.roleId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Crown size={16} className="text-purple-600 mr-2 flex-shrink-0" />
                          <span className="font-medium truncate">{role.roleName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-gray-600 truncate block">{role.description || '-'}</span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Users size={16} className="text-gray-400 mr-1 flex-shrink-0" />
                          <span className="text-sm">{role.userCount || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-sm text-gray-600">
                          {role.permissions?.length || 0} permissions
                        </span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingRole(role);
                              setShowRoleModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-800 p-1"
                            title="Edit Role"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteRole(role.roleId)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Delete Role"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderPermissions = () => (
    <div className="bg-white rounded-xl border shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold">Permission Management</h2>
            <p className="text-gray-600">Configure system permissions and access controls</p>
          </div>
          <button
            onClick={() => {
              setEditingPermission(null);
              setShowPermissionModal(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus size={16} />
            Add Permission
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search permissions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead className="bg-gray-50">
              <tr>
                <th className="w-1/4 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Permission</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="w-1/6 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Application</th>
                <th className="w-2/5 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center">
                    <Loader2 size={20} className="animate-spin mx-auto" />
                  </td>
                </tr>
              ) : (
                permissions
                  .filter(permission => 
                    permission.permissionName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    permission.description?.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((permission) => (
                    <tr key={permission.permissionId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Key size={16} className="text-yellow-600 mr-2 flex-shrink-0" />
                          <span className="font-medium truncate">{permission.permissionName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className={`px-2 py-1 text-xs rounded-full whitespace-nowrap ${
                          permission.permissionType === 'Read' ? 'bg-green-100 text-green-800' :
                          permission.permissionType === 'Write' ? 'bg-blue-100 text-blue-800' :
                          permission.permissionType === 'Execute' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {permission.permissionType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-gray-600 truncate block">{permission.appName || 'System'}</span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-gray-600 truncate block">{permission.description || '-'}</span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingPermission(permission);
                              setShowPermissionModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-800 p-1"
                            title="Edit Permission"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeletePermission(permission.permissionId)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Delete Permission"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full space-y-6 p-6">
      {/* Header */}
      <div className="bg-white rounded-xl border shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <SettingsIcon className="h-6 w-6 text-blue-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            </div>
            <p className="text-gray-600">
              Manage your account and system settings across your organization
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl border shadow-sm">
        <div className="border-b border-gray-200 px-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('roles')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'roles'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Roles
            </button>
            <button
              onClick={() => setActiveTab('permissions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'permissions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Permissions
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
        </div>
      </div>

      {/* Tab Content for Roles and Permissions */}
      {activeTab === 'roles' && renderRoles()}
      {activeTab === 'permissions' && renderPermissions()}

      {/* Role Modal */}
      {showRoleModal && (
        <RoleModal
          role={editingRole}
          permissions={permissions}
          onSave={handleSaveRole}
          onClose={() => {
            setShowRoleModal(false);
            setEditingRole(null);
          }}
        />
      )}

      {/* Permission Modal */}
      {showPermissionModal && (
        <PermissionModal
          permission={editingPermission}
          permissionTypes={permissionTypes}
          applications={applications}
          onSave={handleSavePermission}
          onClose={() => {
            setShowPermissionModal(false);
            setEditingPermission(null);
          }}
        />
      )}
    </div>
  );
};

// Role Modal Component
const RoleModal = ({ role, permissions, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    roleName: role?.roleName || '',
    description: role?.description || '',
    permissionIds: role?.permissions?.map(p => p.permissionId) || []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handlePermissionToggle = (permissionId) => {
    setFormData(prev => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(permissionId)
        ? prev.permissionIds.filter(id => id !== permissionId)
        : [...prev.permissionIds, permissionId]
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            {role ? 'Edit Role' : 'Add New Role'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role Name
            </label>
            <input
              type="text"
              value={formData.roleName}
              onChange={(e) => setFormData(prev => ({ ...prev, roleName: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Permissions
            </label>
            <div className="max-h-60 overflow-y-auto border border-gray-300 rounded-lg p-3">
              {permissions.map((permission) => (
                <div key={permission.permissionId} className="flex items-center mb-2">
                  <input
                    type="checkbox"
                    id={`permission-${permission.permissionId}`}
                    checked={formData.permissionIds.includes(permission.permissionId)}
                    onChange={() => handlePermissionToggle(permission.permissionId)}
                    className="mr-3"
                  />
                  <label htmlFor={`permission-${permission.permissionId}`} className="flex-1">
                    <div className="font-medium">{permission.permissionName}</div>
                    <div className="text-sm text-gray-600">
                      {permission.permissionType} • {permission.appName || 'System'}
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Save size={16} />
              Save Role
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Permission Modal Component
const PermissionModal = ({ permission, permissionTypes, applications, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    permissionName: permission?.permissionName || '',
    permissionType: permission?.permissionType || '',
    description: permission?.description || '',
    appId: permission?.appId || null
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            {permission ? 'Edit Permission' : 'Add New Permission'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Permission Name
            </label>
            <input
              type="text"
              value={formData.permissionName}
              onChange={(e) => setFormData(prev => ({ ...prev, permissionName: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Permission Type
            </label>
            <select
              value={formData.permissionType}
              onChange={(e) => setFormData(prev => ({ ...prev, permissionType: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select Type</option>
              {permissionTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Application
            </label>
            <select
              value={formData.appId || ''}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                appId: e.target.value ? parseInt(e.target.value) : null 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">System Wide</option>
              {applications.map((app) => (
                <option key={app.appId} value={app.appId}>{app.appName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
                            value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Save size={16} />
              Save Permission
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
