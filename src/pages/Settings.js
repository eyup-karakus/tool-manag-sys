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
  Loader2,
  Package,
  Globe,
  Calendar
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Settings = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [editingPermission, setEditingPermission] = useState(null);
  const [editingApplication, setEditingApplication] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [permissionTypes, setPermissionTypes] = useState([]);

  const API_BASE_URL = 'https://supplierportalapi-f7g7dya7cjd9hnfm.germanywestcentral-01.azurewebsites.net/api';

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
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/Applications`);
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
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
    } else if (activeTab === 'applications') {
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
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/Role/${roleId}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          await fetchRoles();
          alert('Rol başarıyla silindi!');
        } else {
          const errorText = await response.text();
          console.error('Delete failed:', response.status, errorText);
          
          if (errorText.includes('kullanıcılar tarafından kullanılıyor')) {
            alert('Bu rol kullanıcılar tarafından kullanılıyor ve silinemez. Önce bu rolü kullanan kullanıcıları başka bir role atayın.');
          } else {
            alert(`Rol silinirken hata oluştu: ${response.status} - ${errorText}`);
          }
        }
      } catch (error) {
        console.error('Error deleting role:', error);
        alert(`Rol silinirken hata oluştu: ${error.message}`);
      } finally {
        setLoading(false);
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

  // Application Management Functions
  const handleSaveApplication = async (applicationData) => {
    try {
      const url = editingApplication 
        ? `${API_BASE_URL}/Applications/${editingApplication.appId}`
        : `${API_BASE_URL}/Applications`;
      
      const method = editingApplication ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicationData)
      });

      if (response.ok) {
        fetchApplications();
        setShowApplicationModal(false);
        setEditingApplication(null);
        alert(editingApplication ? 'Uygulama başarıyla güncellendi!' : 'Uygulama başarıyla eklendi!');
      } else {
        const errorText = await response.text();
        alert(`Uygulama kaydedilirken hata oluştu: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error('Error saving application:', error);
      alert(`Uygulama kaydedilirken hata oluştu: ${error.message}`);
    }
  };

  const handleDeleteApplication = async (appId) => {
    if (window.confirm('Bu uygulamayı silmek istediğinizden emin misiniz?')) {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/Applications/${appId}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          await fetchApplications();
          alert('Uygulama başarıyla silindi!');
        } else {
          const errorText = await response.text();
          console.error('Delete failed:', response.status, errorText);
          alert(`Uygulama silinirken hata oluştu: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.error('Error deleting application:', error);
        alert(`Uygulama silinirken hata oluştu: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  // Render Functions
  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-lg border border-white/20 shadow-xl p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mr-4">
              <User size={24} className="text-blue-300" />
            </div>
            <h3 className="text-lg font-semibold">{t('profile_settings')}</h3>
          </div>
          <p className="text-gray-600 mb-4">{t('profile_settings_desc')}</p>
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            {t('edit_profile')}
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-lg border border-white/20 shadow-xl p-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mr-4">
              <Bell size={24} className="text-green-300" />
            </div>
            <h3 className="text-lg font-semibold text-white">{t('notifications_settings')}</h3>
          </div>
          <p className="text-gray-300 mb-4">{t('notifications_desc')}</p>
          <button className="text-blue-300 hover:text-blue-100 text-sm font-medium">
            {t('manage_notifications')}
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-lg border border-white/20 shadow-xl p-6 cursor-pointer hover:shadow-2xl transition-shadow"
             onClick={() => setActiveTab('applications')}>
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center mr-4">
              <Package size={24} className="text-orange-300" />
            </div>
            <h3 className="text-lg font-semibold text-white">{t('application_management')}</h3>
          </div>
          <p className="text-gray-300 mb-4">{t('application_management_desc')}</p>
          <button className="text-blue-300 hover:text-blue-100 text-sm font-medium">
            {t('manage_applications')}
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-lg border border-white/20 shadow-xl p-6 cursor-pointer hover:shadow-2xl transition-shadow"
             onClick={() => setActiveTab('roles')}>
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mr-4">
              <Crown size={24} className="text-purple-300" />
            </div>
            <h3 className="text-lg font-semibold text-white">{t('role_management')}</h3>
          </div>
          <p className="text-gray-300 mb-4">{t('role_management_desc')}</p>
          <button className="text-blue-300 hover:text-blue-100 text-sm font-medium">
            {t('manage_roles')}
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-lg border border-white/20 shadow-xl p-6 cursor-pointer hover:shadow-2xl transition-shadow"
             onClick={() => setActiveTab('permissions')}>
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center mr-4">
              <Key size={24} className="text-yellow-300" />
            </div>
            <h3 className="text-lg font-semibold text-white">{t('permission_management')}</h3>
          </div>
          <p className="text-gray-300 mb-4">{t('permission_management_desc')}</p>
          <button className="text-blue-300 hover:text-blue-100 text-sm font-medium">
            {t('manage_permissions')}
          </button>
        </div>
      </div>
    </div>
  );

  const renderApplications = () => (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 shadow-xl">
      <div className="p-6 border-b border-white/20">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold text-white">{t('application_management')}</h2>
            <p className="text-gray-300">{t('application_management_desc')}</p>
          </div>
          <button
            onClick={() => {
              setEditingApplication(null);
              setShowApplicationModal(true);
            }}
            className="bg-blue-600/80 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 backdrop-blur-sm"
          >
            <Plus size={16} />
            {t('add_application')}
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('search_applications')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm"
            />
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead className="bg-white/5">
              <tr>
                <th className="w-1/5 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('application')}</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('application_type')}</th>
                <th className="w-2/5 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('description')}</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('users_count')}</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('created')}</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white/5 divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center">
                    <Loader2 size={20} className="animate-spin mx-auto" />
                  </td>
                </tr>
              ) : (
                applications
                  .filter(app => 
                    app.appName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    app.description?.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((app) => (
                    <tr key={app.appId} className="hover:bg-white/10">
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Package size={16} className="text-orange-300 mr-2 flex-shrink-0" />
                          <span className="font-medium truncate text-white">{app.appName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className={`px-2 py-1 text-xs rounded-full whitespace-nowrap ${
                          app.appType === 'Web' ? 'bg-blue-500/20 text-blue-300' :
                          app.appType === 'Desktop' ? 'bg-green-500/20 text-green-300' :
                          app.appType === 'Mobile' ? 'bg-purple-500/20 text-purple-300' :
                          'bg-gray-500/20 text-gray-300'
                        }`}>
                          <Globe size={12} className="inline mr-1" />
                          {app.appType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-gray-300 truncate block">{app.description || '-'}</span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Users size={16} className="text-gray-400 mr-1 flex-shrink-0" />
                          <span className="text-sm text-gray-300">{app.userRoleCount || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Calendar size={16} className="text-gray-400 mr-1 flex-shrink-0" />
                          <span className="text-sm text-gray-300">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingApplication(app);
                              setShowApplicationModal(true);
                            }}
                            className="text-blue-300 hover:text-blue-100 p-1"
                            title={t('edit_application')}
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteApplication(app.appId)}
                            disabled={loading}
                            className={`p-1 ${loading ? 'text-gray-400 cursor-not-allowed' : 'text-red-300 hover:text-red-100'}`}
                            title={t('delete_application')}
                          >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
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

  const renderRoles = () => (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 shadow-xl">
      <div className="p-6 border-b border-white/20">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold text-white">{t('role_management')}</h2>
            <p className="text-gray-300">{t('role_management_desc')}</p>
          </div>
          <button
            onClick={() => {
              setEditingRole(null);
              setShowRoleModal(true);
            }}
            className="bg-blue-600/80 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 backdrop-blur-sm"
          >
            <Plus size={16} />
            {t('add_role')}
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('search_roles')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm"
            />
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead className="bg-white/5">
              <tr>
                <th className="w-1/4 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider text-left">{t('role')}</th>
                <th className="w-2/5 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider text-left">{t('description')}</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider text-left">{t('users')}</th>
                <th className="w-1/6 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider text-left">{t('permissions')}</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider text-left">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white/5 divide-y divide-white/10">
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
                    <tr key={role.roleId} className="hover:bg-white/10">
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Crown size={16} className="text-purple-300 mr-2 flex-shrink-0" />
                          <span className="font-medium truncate text-white">{role.roleName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-gray-300 truncate block">{role.description || '-'}</span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Users size={16} className="text-gray-400 mr-1 flex-shrink-0" />
                          <span className="text-sm text-gray-300">{role.userCount || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-sm text-gray-300">
                          {role.permissions?.length || 0} {t('permissions')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingRole(role);
                              setShowRoleModal(true);
                            }}
                            className="text-blue-300 hover:text-blue-100 p-1"
                            title={t('edit_role')}
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteRole(role.roleId)}
                            disabled={loading}
                            className={`p-1 ${loading ? 'text-gray-400 cursor-not-allowed' : 'text-red-300 hover:text-red-100'}`}
                            title={t('delete_role')}
                          >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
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
    <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 shadow-xl">
      <div className="p-6 border-b border-white/20">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-semibold text-white">{t('permission_management')}</h2>
            <p className="text-gray-300">{t('permission_management_desc')}</p>
          </div>
          <button
            onClick={() => {
              setEditingPermission(null);
              setShowPermissionModal(true);
            }}
            className="bg-blue-600/80 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 backdrop-blur-sm"
          >
            <Plus size={16} />
{t('add_permission')}
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('search_permissions')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm"
            />
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead className="bg-white/5">
              <tr>
                <th className="w-1/4 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('permission')}</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('type')}</th>
                <th className="w-1/6 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('application')}</th>
                <th className="w-2/5 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('description')}</th>
                <th className="w-1/8 px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white/5 divide-y divide-white/10">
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
                    <tr key={permission.permissionId} className="hover:bg-white/10">
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center">
                          <Key size={16} className="text-yellow-300 mr-2 flex-shrink-0" />
                          <span className="font-medium truncate text-white">{permission.permissionName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className={`px-2 py-1 text-xs rounded-full whitespace-nowrap ${
                          permission.permissionType === 'Read' ? 'bg-green-500/20 text-green-300' :
                          permission.permissionType === 'Write' ? 'bg-blue-500/20 text-blue-300' :
                          permission.permissionType === 'Execute' ? 'bg-purple-500/20 text-purple-300' :
                                                    'bg-gray-500/20 text-gray-300'
                        }`}>
                          {permission.permissionType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-gray-300 truncate block">{permission.appName || 'System'}</span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span className="text-gray-300 truncate block">{permission.description || '-'}</span>
                      </td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingPermission(permission);
                              setShowPermissionModal(true);
                            }}
                            className="text-blue-300 hover:text-blue-100 p-1"
                            title={t('edit_permission')}
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeletePermission(permission.permissionId)}
                            className="text-red-300 hover:text-red-100 p-1"
                            title={t('delete_permission')}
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating geometric shapes */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-blue-500/10 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-indigo-500/10 rounded-lg rotate-45 animate-bounce"></div>
        <div className="absolute bottom-32 left-40 w-28 h-28 bg-purple-500/10 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-cyan-500/10 rounded-lg rotate-12 animate-bounce delay-500"></div>
        
        {/* Light effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 w-full space-y-6 p-6">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 shadow-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 bg-blue-500/20 rounded-lg backdrop-blur-sm">
                  <SettingsIcon className="h-6 w-6 text-blue-300" />
                </div>
                <h1 className="text-2xl font-bold text-white">{t('settings_title')}</h1>
              </div>
              <p className="text-gray-300">
                {t('settings_description')}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 shadow-xl">
          <div className="border-b border-white/20 px-6">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-400 text-blue-300'
                    : 'border-transparent text-gray-300 hover:text-white hover:border-gray-400'
                }`}
              >
                {t('overview')}
              </button>
              <button
                onClick={() => setActiveTab('applications')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'applications'
                    ? 'border-blue-400 text-blue-300'
                    : 'border-transparent text-gray-300 hover:text-white hover:border-gray-400'
                }`}
              >
                {t('applications')}
              </button>
              <button
                onClick={() => setActiveTab('roles')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'roles'
                    ? 'border-blue-400 text-blue-300'
                    : 'border-transparent text-gray-300 hover:text-white hover:border-gray-400'
                }`}
              >
                {t('roles')}
              </button>
              <button
                onClick={() => setActiveTab('permissions')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'permissions'
                    ? 'border-blue-400 text-blue-300'
                    : 'border-transparent text-gray-300 hover:text-white hover:border-gray-400'
                }`}
              >
                {t('permissions')}
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && renderOverview()}
          </div>
        </div>

        {/* Tab Content for Applications, Roles and Permissions */}
        {activeTab === 'applications' && renderApplications()}
        {activeTab === 'roles' && renderRoles()}
        {activeTab === 'permissions' && renderPermissions()}
      </div>

      {/* Application Modal */}
      {showApplicationModal && (
        <ApplicationModal
          application={editingApplication}
          onSave={handleSaveApplication}
          onClose={() => {
            setShowApplicationModal(false);
            setEditingApplication(null);
          }}
        />
      )}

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

// Application Modal Component
const ApplicationModal = ({ application, onSave, onClose }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    appName: application?.appName || '',
    appType: application?.appType || 'Web',
    description: application?.description || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const appTypes = ['Web', 'Desktop', 'Mobile', 'API', 'Service'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            {application ? t('edit_application') : t('add_new_application')}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('application_name')} *
            </label>
            <input
              type="text"
              value={formData.appName}
              onChange={(e) => setFormData(prev => ({ ...prev, appName: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              placeholder={t('enter_application_name')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('application_type')} *
            </label>
            <select
              value={formData.appType}
              onChange={(e) => setFormData(prev => ({ ...prev, appType: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {appTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('description')}
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              placeholder={t('enter_application_description')}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Save size={16} />
              {t('save_application')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Role Modal Component
const RoleModal = ({ role, permissions, onSave, onClose }) => {
  const { t } = useLanguage();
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
            {role ? t('edit_role') : t('add_new_role')}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('role_name')}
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
              {t('description')}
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
              {t('permissions')}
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
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Save size={16} />
              {t('save_role')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Permission Modal Component
const PermissionModal = ({ permission, permissionTypes, applications, onSave, onClose }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    permissionName: permission?.permissionName || '',
    permissionType: 'Read', // Sabit olarak Read
    description: permission?.description || '',
    appId: permission?.appId || (applications.length > 0 ? applications[0].appId : null)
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
            {permission ? t('edit_permission') : t('add_new_permission')}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('permission_name')} *
            </label>
            <select
              value={formData.permissionName}
              onChange={(e) => setFormData(prev => ({ ...prev, permissionName: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">{t('select_application')}</option>
              {applications.map((app) => (
                <option key={app.appId} value={app.appName}>{app.appName}</option>
              ))}
            </select>
          </div>

          {/* Permission Type gizli - her zaman Read */}
          <input
            type="hidden"
            value={formData.permissionType}
          />

          {/* Application selection gizli - otomatik olarak seçilen application */}
          <input
            type="hidden"
            value={formData.appId || ''}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('description')}
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              placeholder={t('enter_permission_description')}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Save size={16} />
              {t('save_permission')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


export default Settings;
