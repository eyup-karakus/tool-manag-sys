import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Crown, 
  Shield, 
  User, 
  X,
  Save,
  AlertCircle,
  Loader2,
  UserCheck,
  UserX,
  Mail,
  Calendar,
  MapPin,
  Building,
  Download,
  Eye,
  Settings,
  Lock,
  EyeOff,
  Info
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useLanguage } from '../contexts/LanguageContext';

const UserManagement = () => {
  const { t } = useLanguage();
  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterLocation, setFilterLocation] = useState('all');
  const [sortBy, setSortBy] = useState('fullName');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedDepartmentForExport, setSelectedDepartmentForExport] = useState('all');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedUserProfile, setSelectedUserProfile] = useState(null);
  const [userRoles, setUserRoles] = useState([]);
  const [profileLoading, setProfileLoading] = useState(false);
  const [showMultiApprovalModal, setShowMultiApprovalModal] = useState(false);

  // API Base URL
  const API_BASE_URL = 'https://localhost:7295/api';

  // API Helper Functions
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const handleApiError = (error) => {
    console.error('API Error:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return error.response?.data?.message || error.message || 'An error occurred';
  };

  // Fetch Users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/Users`, { headers: getAuthHeaders() });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setUsers(data);
      setFilteredUsers(data);
      setError(null);
    } catch (error) {
      setError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  // Fetch User Roles for Profile
  const fetchUserRoles = async (userId) => {
    try {
      setProfileLoading(true);
      const response = await fetch(`${API_BASE_URL}/UserRole`, { headers: getAuthHeaders() });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      // Filter roles for specific user
      const userSpecificRoles = data.filter(role => role.userId === userId);
      setUserRoles(userSpecificRoles);
    } catch (error) {
      console.error('User roles fetch error:', error);
      setUserRoles([]);
    } finally {
      setProfileLoading(false);
    }
  };

  // Open Profile Modal
  const openProfileModal = (user) => {
    setSelectedUserProfile(user);
    setShowProfileModal(true);
    fetchUserRoles(user.userId);
  };

  // Close Profile Modal
  const closeProfileModal = () => {
    setShowProfileModal(false);
    setSelectedUserProfile(null);
    setUserRoles([]);
  };

  // Fetch Pending Users
  const fetchPendingUsers = async () => {
    try {
      setApprovalLoading(true);
      const response = await fetch(`${API_BASE_URL}/UserApproval/pending`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setPendingUsers(data);
      setError(null);
    } catch (error) {
      console.error('Error fetching pending users:', error);
      setError(handleApiError(error));
    } finally {
      setApprovalLoading(false);
    }
  };

  // Fetch Roles
  const fetchRoles = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/Role`, { headers: getAuthHeaders() });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setRoles(data);
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  };

  // Approve User
  const approveUser = async (userId, approvalToken) => {
    try {
      const response = await fetch(`${API_BASE_URL}/UserApproval/approve?userId=${userId}&token=${approvalToken}&action=approve`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to approve user');
      }

      return true;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  };

  // Reject User
  const rejectUser = async (userId, approvalToken, reason = '') => {
    try {
      let url = `${API_BASE_URL}/UserApproval/approve?userId=${userId}&token=${approvalToken}&action=reject`;
      if (reason) {
        url += `&rejectionReason=${encodeURIComponent(reason)}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to reject user');
      }

      return true;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  };

  // Send Admin Notification
  const sendAdminNotification = async (adminEmail, adminName = 'Administrator') => {
    try {
      setNotificationLoading(true);
      const adminData = {
        adminEmail: adminEmail,
        adminName: adminName,
        approvalBaseUrl: `${window.location.origin}/api/UserApproval`
      };

      const response = await fetch(`${API_BASE_URL}/UserApproval/notify-admin`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(adminData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send notification');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      throw new Error(handleApiError(error));
    } finally {
      setNotificationLoading(false);
    }
  };

  // Create User
  const createUser = async (userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Users`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create user');
      }
      return await response.json();
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  };

  // Update User
  const updateUser = async (userId, userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Users/${userId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update user');
      }
      return await response.json();
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  };

  // Delete User
  const deleteUser = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Users/${userId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete user');
      }
      return true;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchPendingUsers();
  }, []);

  // --- Dynamic options from users ---
  const departmentOptions = Array.from(
    new Set(users.map(u => (u.department || '').trim()).filter(Boolean))
  ).sort();

  const locationOptions = Array.from(
    new Set(users.map(u => (u.location || '').trim()).filter(Boolean))
  ).sort();

  // Filter + Search + Sort
  useEffect(() => {
    let filtered = [...users];

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        (user.fullName || '').toLowerCase().includes(q) ||
        (user.email || '').toLowerCase().includes(q) ||
        (user.username || '').toLowerCase().includes(q) ||
        (user.department || '').toLowerCase().includes(q) ||
        (user.location || '').toLowerCase().includes(q)
      );
    }

    if (filterRole !== 'all') {
      filtered = filtered.filter(u => u.roles?.some(r => r.roleName === filterRole));
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(u => (u.status || '').toLowerCase() === filterStatus);
    }

    if (filterDepartment !== 'all') {
      filtered = filtered.filter(u => (u.department || '').trim() === filterDepartment);
    }

    if (filterLocation !== 'all') {
      filtered = filtered.filter(u => (u.location || '').trim() === filterLocation);
    }

    filtered.sort((a, b) => {
      let aValue = a[sortBy] || '';
      let bValue = b[sortBy] || '';
      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aValue = new Date(aValue || 0);
        bValue = new Date(bValue || 0);
      }
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredUsers(filtered);
    setCurrentPage(1);
  }, [users, searchTerm, filterRole, filterStatus, filterDepartment, filterLocation, sortBy, sortOrder]);

  // Pagination
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  // Stats
  const stats = {
    total: users.length,
    active: users.filter(u => (u.status || '').toLowerCase() === 'active').length,
    inactive: users.filter(u => (u.status || '').toLowerCase() === 'inactive').length,
    pending: users.filter(u => (u.status || '').toLowerCase() === 'pending').length + pendingUsers.length,
    admins: users.filter(u => u.roles?.some(r => r.roleName === 'admin')).length,
    managers: users.filter(u => u.roles?.some(r => r.roleName === 'Manager')).length,
    regularUsers: users.filter(u => u.roles?.some(r => r.roleName === 'User')).length
  };

  const getStatusBadge = (status) => {
    const statusLower = (status || '').toLowerCase();
    const badges = {
      active: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle, text: 'Active' },
      inactive: { color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle, text: 'Inactive' },
      pending: { color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Clock, text: 'Pending' }
    };
    const badge = badges[statusLower] || badges.active;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${badge.color}`}>
        <Icon size={12} className="mr-1.5" />
        {badge.text}
      </span>
    );
  };

  const getRoleBadge = (roleName) => {
    const badges = {
      Admin: { color: 'bg-purple-100 text-purple-800 border-purple-200', icon: Crown },
      Manager: { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Shield },
      User: { color: 'bg-slate-100 text-slate-800 border-slate-200', icon: User }
    };
    const badge = badges[roleName] || badges.User;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${badge.color} mr-1 mb-1`}>
        <Icon size={12} className="mr-1.5" />
        {roleName}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // CRUD handlers
  const handleAddUser = async (userData) => {
    try {
      await createUser(userData);
      await fetchUsers();
      setShowAddModal(false);
    } catch (error) {
      setError(error.message);
    }
  };

  const handleEditUser = async (userData) => {
    try {
      await updateUser(editingUser.userId, userData);
      await fetchUsers();
      setShowEditModal(false);
      setEditingUser(null);
    } catch (error) {
      setError(error.message);
    }
  };

  // Excel Export Function
  const handleExportToExcel = () => {
    let dataToExport = users;
    
    // Filter by department if selected
    if (selectedDepartmentForExport !== 'all') {
      dataToExport = users.filter(user => 
        (user.department || '').trim() === selectedDepartmentForExport
      );
    }

    // Prepare data for Excel
    const excelData = dataToExport.map(user => ({
      'Ad Soyad': user.fullName || '',
      'Kullanıcı Adı': user.username || '',
      'E-posta': user.email || '',
      'Departman': user.department || '',
      'Lokasyon': user.location || '',
      'Durum': user.status || '',
      'Roller': user.roles?.map(role => role.roleName).join(', ') || '',
      'Oluşturma Tarihi': user.createdAt ? new Date(user.createdAt).toLocaleDateString('tr-TR') : '',
      'Güncelleme Tarihi': user.updatedAt ? new Date(user.updatedAt).toLocaleDateString('tr-TR') : ''
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const colWidths = [
      { wch: 20 }, // Ad Soyad
      { wch: 15 }, // Kullanıcı Adı
      { wch: 25 }, // E-posta
      { wch: 15 }, // Departman
      { wch: 15 }, // Lokasyon
      { wch: 10 }, // Durum
      { wch: 20 }, // Roller
      { wch: 15 }, // Oluşturma Tarihi
      { wch: 15 }  // Güncelleme Tarihi
    ];
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Kullanıcılar');

    // Generate filename
    const departmentText = selectedDepartmentForExport === 'all' ? 'Tum_Departmanlar' : selectedDepartmentForExport.replace(/\s+/g, '_');
    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `Kullanicilar_${departmentText}_${timestamp}.xlsx`;

    // Save file
    XLSX.writeFile(wb, filename);
    
    // Close modal
    setShowExportModal(false);
    setSelectedDepartmentForExport('all');
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(userId);
        await fetchUsers();
      } catch (error) {
        setError(error.message);
      }
    }
  };

  // Approval operations
  const handleApproveUser = async (user) => {
    if (window.confirm(`Are you sure you want to approve ${user.fullName || user.username}?`)) {
      try {
        await approveUser(user.userId, user.approvalToken);
        await fetchPendingUsers();
        await fetchUsers();
        alert('User approved successfully!');
      } catch (error) {
        setError(error.message);
      }
    }
  };

  const handleRejectUser = async (user, reason = '') => {
    const rejectionReason = reason || prompt('Please provide a reason for rejection (optional):') || '';
    if (window.confirm(`Are you sure you want to reject ${user.fullName || user.username}?`)) {
      try {
        await rejectUser(user.userId, user.approvalToken, rejectionReason);
        await fetchPendingUsers();
        await fetchUsers();
        alert('User rejected successfully!');
      } catch (error) {
        setError(error.message);
      }
    }
  };

  // Email Notification Modal
  const EmailNotificationModal = ({ show, onClose }) => {
    const [emailData, setEmailData] = useState({
      adminEmail: '',
      adminName: 'Administrator'
    });
    const [emailError, setEmailError] = useState(null);

    useEffect(() => {
      if (show) {
        setEmailData({
          adminEmail: '',
          adminName: 'Administrator'
        });
        setEmailError(null);
      }
    }, [show]);

    const handleSendNotification = async (e) => {
      e.preventDefault();
      setEmailError(null);

      if (!emailData.adminEmail.trim()) {
        setEmailError('Email address is required');
        return;
      }

      if (!emailData.adminName.trim()) {
        setEmailError('Admin name is required');
        return;
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailData.adminEmail)) {
        setEmailError('Please enter a valid email address');
        return;
      }

      try {
        const result = await sendAdminNotification(emailData.adminEmail, emailData.adminName);
        alert(result.message || 'Notification sent successfully!');
        onClose();
      } catch (error) {
        setEmailError(error.message);
      }
    };

    if (!show) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
          <div className="flex justify-between items-center p-6 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Send Email Notification</h2>
              <p className="text-sm text-gray-500 mt-1">Notify admin about pending user approvals</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
              <X size={20} />
            </button>
          </div>
          
          {emailError && (
            <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
              <AlertCircle size={16} className="text-red-500 mr-2" />
              <span className="text-red-700 text-sm">{emailError}</span>
            </div>
          )}
          
          <form onSubmit={handleSendNotification} className="p-6 space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-4">
              <div className="flex items-center mb-2">
                <Mail size={16} className="text-blue-600 mr-2" />
                <span className="text-sm font-medium text-blue-900">Notification Details</span>
              </div>
              <p className="text-xs text-blue-700">
                An email will be sent with details of {pendingUsers.length} pending user(s) awaiting approval.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Admin Email Address *</label>
              <input
                type="email"
                required
                value={emailData.adminEmail}
                onChange={(e) => setEmailData({...emailData, adminEmail: e.target.value})}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="admin@company.com"
                disabled={notificationLoading}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Admin Name *</label>
              <input
                type="text"
                required
                value={emailData.adminName}
                onChange={(e) => setEmailData({...emailData, adminName: e.target.value})}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Administrator"
                disabled={notificationLoading}
              />
            </div>
            
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button type="button" onClick={onClose} className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50" disabled={notificationLoading}>
                Cancel
              </button>
              <button type="submit" disabled={notificationLoading || pendingUsers.length === 0} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center disabled:opacity-50">
                {notificationLoading ? (<><Loader2 size={16} className="mr-2 animate-spin" />Sending...</>) : (<><Mail size={16} className="mr-2" />Send Notification</>)}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Pending Users Approval Modal
  const PendingUsersModal = ({ show, onClose }) => {
    if (!show) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center p-6 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Pending User Approvals</h2>
              <p className="text-sm text-gray-500 mt-1">{pendingUsers.length} users awaiting approval</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
              <X size={20} />
            </button>
          </div>
          
          <div className="p-6">
            {pendingUsers.length > 0 && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-blue-900">Email Notification</h3>
                    <p className="text-xs text-blue-700 mt-1">Send email notification to administrator about pending approvals</p>
                  </div>
                  <button onClick={() => setShowNotificationModal(true)} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm">
                    <Mail size={14} className="mr-1.5" />
                    Send Email
                  </button>
                </div>
              </div>
            )}

            {approvalLoading ? (
              <div className="text-center py-8">
                <Loader2 size={32} className="animate-spin text-blue-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading pending users...</p>
              </div>
            ) : pendingUsers.length === 0 ? (
              <div className="text-center py-8">
                <UserCheck size={48} className="text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No pending approvals</h3>
                <p className="text-gray-500">All users have been processed.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingUsers.map((user) => (
                  <div key={user.userId} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {user.fullName ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase() : user.username.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900">{user.fullName || user.username}</h4>
                          <div className="mt-2 space-y-1">
                            <div className="flex items-center text-sm text-gray-600">
                              <Calendar size={14} className="mr-2" />
                              Registered: {formatDate(user.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2 ml-4">
                        <button onClick={() => handleApproveUser(user)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center text-sm">
                          <UserCheck size={16} className="mr-2" />
                          Approve
                        </button>
                        <button onClick={() => handleRejectUser(user)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center text-sm">
                          <UserX size={16} className="mr-2" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const MultiApprovalModal = ({ show, onClose, users }) => {
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [emailData, setEmailData] = useState({ adminEmail: "", adminName: "Administrator" });
    const [loading, setLoading] = useState(false);

    const toggleUserSelection = (userId) => {
      if (selectedUsers.includes(userId)) {
        setSelectedUsers(selectedUsers.filter((id) => id !== userId));
      } else {
        setSelectedUsers([...selectedUsers, userId]);
      }
    };

    const handleSend = async () => {
      if (!emailData.adminEmail) {
        alert("Admin email required");
        return;
      }
      if (selectedUsers.length === 0) {
        alert("En az bir kullanıcı seçmelisiniz");
        return;
      }

      const selectedUserDetails = users
        .filter((u) => selectedUsers.includes(u.userId))
        .map((u) => ({
          userId: u.userId,
          fullName: u.fullName,
          username: u.username,
          email: u.email,
          department: u.department,
          location: u.location,
          applications: u.roles?.map((r) => r.applicationName || r.roleName) || [],
        }));

      const payload = {
        adminEmail: emailData.adminEmail,
        adminName: emailData.adminName,
        approvalBaseUrl: `${window.location.origin}/api/UserApproval`,
        users: selectedUserDetails,
      };

      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/UserApproval/send-multi-approval`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error("Failed to send multi approval email");

        alert("Onay maili gönderildi!");
        onClose();
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (!show) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
          <h2 className="text-lg font-bold mb-4">Onaya Gönder</h2>

          {/* Admin Email */}
          <input
            type="email"
            placeholder="Admin Email"
            value={emailData.adminEmail}
            onChange={(e) => setEmailData({ ...emailData, adminEmail: e.target.value })}
            className="w-full border p-2 mb-3 rounded"
          />

          {/* Kullanıcı Seçim Listesi */}
          <div className="max-h-64 overflow-y-auto border rounded p-3 mb-4">
            {users.map((user) => (
              <label
                key={user.userId}
                className="flex items-center justify-between border-b py-2 cursor-pointer"
              >
                <div>
                  <p className="font-semibold">{user.fullName || user.username}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
                <input
                  type="checkbox"
                  checked={selectedUsers.includes(user.userId)}
                  onChange={() => toggleUserSelection(user.userId)}
                />
              </label>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
              İptal
            </button>
            <button
              onClick={handleSend}
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Gönderiliyor..." : "Onaya Gönder"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Modern User Form Modal - YENİ TASARIM
  const UserFormModal = ({ show, onClose, onSubmit, user = null, title }) => {
    const departments = [
      "İDARİ İŞLER","HR","PROJE","ARGE","MUHASEBE","HUKUK",
      "KALİTE GÜVENCE","LOJİSTİK VE PLANLAMA","İŞ GELİŞTİRME",
    ];
    const locations = ["Ataşehir","Bursa","Gebze","Ankara","İFM"];

    const [formData, setFormData] = useState({
      username: '', email: '', fullName: '', password: '',
      status: 'Active', department: '', location: '', roleIds: []
    });
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState(null);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
      if (user) {
        setFormData({
          username: user.username || '',
          email: user.email || '',
          fullName: user.fullName || '',
          password: '',
          status: user.status || 'Active',
          department: user.department || '',
          location: user.location || '',
          roleIds: user.roles?.map(r => r.roleId) || []
        });
      } else {
        setFormData({
          username: '', email: '', fullName: '', password: '',
          status: 'Active', department: '', location: '', roleIds: []
        });
      }
      setFormError(null);
      setShowPassword(false);
    }, [user, show]);

    const handleSubmit = async (e) => {
      e.preventDefault();
      setFormLoading(true);
      setFormError(null);
      try {
        if (!formData.username.trim()) throw new Error('Username is required');
        if (!formData.email.trim()) throw new Error('Email is required');
        if (!formData.fullName.trim()) throw new Error('Full name is required');
        if (!user && !formData.password.trim()) throw new Error('Password is required for new users');
        if (!formData.roleIds || formData.roleIds.length === 0) throw new Error('En az bir erişim yetkisi seçmelisiniz');
        await onSubmit(formData);
      } catch (error) {
        setFormError(error.message);
      } finally {
        setFormLoading(false);
      }
    };

    const statusOptions = [
      { value: 'Active', label: 'Aktif', color: 'green', icon: CheckCircle },
      { value: 'Inactive', label: 'Pasif', color: 'red', icon: AlertCircle },
      { value: 'Pending', label: 'Beklemede', color: 'yellow', icon: Clock }
    ];

    if (!show) return null;

    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden border border-gray-100">
          
          {/* Header - Modern Gradient */}
          <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            <div className="relative flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{title}</h2>
                  <p className="text-blue-100 text-sm mt-1">
                    Sistem kullanıcısı bilgilerini girin ve yetkilendirin
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                disabled={formLoading}
                className="w-10 h-10 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center transition-all duration-200 group disabled:opacity-50"
              >
                <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform duration-200" />
              </button>
            </div>
          </div>

          {/* Error Display */}
          {formError && (
            <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center shadow-sm">
              <AlertCircle size={18} className="text-red-500 mr-3 flex-shrink-0" />
              <span className="text-red-700 text-sm font-medium">{formError}</span>
            </div>
          )}

          {/* Content */}
          <div className="p-6 max-h-[70vh] overflow-y-auto" style={{
            scrollbarWidth: '6px',
          }}>
            <div className="space-y-6">
              
              {/* User Information Section */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  Kullanıcı Bilgileri
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      {t('username')} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        required
                        value={formData.username}
                        onChange={(e) => setFormData({...formData, username: e.target.value})}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 transition-all duration-200 hover:border-gray-400"
                        placeholder={t('enterUsername')}
                        disabled={formLoading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Tam Ad <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 transition-all duration-200 hover:border-gray-400"
                      placeholder="Tam adınızı girin"
                      disabled={formLoading}
                    />
                  </div>

                  <div className="space-y-2 lg:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      E-posta <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 transition-all duration-200 hover:border-gray-400"
                        placeholder="E-posta adresinizi girin"
                        disabled={formLoading}
                      />
                    </div>
                  </div>

                  {!user && (
                    <div className="space-y-2 lg:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        Şifre <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={formData.password}
                          onChange={(e) => setFormData({...formData, password: e.target.value})}
                          className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 transition-all duration-200 hover:border-gray-400"
                          placeholder="Şifrenizi girin (en az 6 karakter)"
                          minLength={6}
                          disabled={formLoading}
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={formLoading}
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                          ) : (
                            <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Organization Information */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <Building className="w-4 h-4 text-green-600" />
                  </div>
                  Organizasyon Bilgileri
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">{t('status')}</label>
                    <div className="space-y-2">
                      {statusOptions.map((status) => {
                        const Icon = status.icon;
                        const isSelected = formData.status === status.value;
                        return (
                          <label key={status.value} className={`flex items-center p-3 border-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-all duration-200 ${
                            isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                          }`}>
                            <input
                              type="radio"
                              name="status"
                              value={status.value}
                              checked={isSelected}
                              onChange={(e) => setFormData({...formData, status: e.target.value})}
                              className="sr-only"
                              disabled={formLoading}
                            />
                            <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                              isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                            }`}>
                              {isSelected && (
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              )}
                            </div>
                            <Icon className={`w-4 h-4 mr-2 ${
                              status.color === 'green' ? 'text-green-600' : 
                              status.color === 'red' ? 'text-red-600' : 'text-yellow-600'
                            }`} />
                            <span className="text-sm font-medium text-gray-700">{status.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      {t('department')} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Building className="h-5 w-5 text-gray-400" />
                      </div>
                      <select
                        value={formData.department}
                        onChange={(e) => setFormData({...formData, department: e.target.value})}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 transition-all duration-200 hover:border-gray-400"
                        disabled={formLoading}
                      >
                        <option value="">{t('selectDepartment')}</option>
                        {departments.map(dep => <option key={dep} value={dep}>{dep}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      {t('location')} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MapPin className="h-5 w-5 text-gray-400" />
                      </div>
                      <select
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 transition-all duration-200 hover:border-gray-400"
                        disabled={formLoading}
                      >
                        <option value="">{t('selectLocation')}</option>
                        {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Access Permissions */}
              {/* Access Permissions */}
              {/* Access Permissions */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <Shield className="w-4 h-4 text-blue-600" />
                  </div>
                  Erişim Yetkileri <span className="text-red-500">*</span>
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
                  {roles.map((role) => {
                    const isSelected = formData.roleIds.includes(role.roleId);
                    return (
                      <label key={role.roleId} className={`flex items-start p-4 border-2 rounded-xl hover:bg-white hover:shadow-md cursor-pointer transition-all duration-200 group ${
                        isSelected ? 'border-blue-300 bg-blue-50' : 'border-gray-200'}
                      }`}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            setFormData(curr => ({
                              ...curr,
                              roleIds: e.target.checked
                                ? [...curr.roleIds, role.roleId]
                                : curr.roleIds.filter(id => id !== role.roleId)
                            }));
                          }}
                          className="mt-1 h-5 w-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                          disabled={formLoading}
                        />
                        <div className="ml-3 flex-1">
                          <div className="flex items-center">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2">
                              {role.roleName}
                            </span>
                          </div>
                          {role.description && (
                            <p className="text-sm text-gray-600 mt-1">({role.description})</p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
                
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start">
                    <Info className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-800 font-medium">
                      Kullanıcının erişebileceği sistem modülleri seçilen rollere göre belirlenir.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="bg-gray-50 px-6 py-6 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              <span className="text-red-500">*</span> ile işaretli alanlar zorunludur
            </div>
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:shadow-sm transition-all duration-200 font-medium"
                disabled={formLoading}
              >
                İptal
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={formLoading}
                className="px-8 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-600 hover:shadow-lg transition-all duration-200 font-medium flex items-center disabled:opacity-50"
              >
                {formLoading ? (
                  <>
                    <Loader2 size={18} className="mr-2 animate-spin" />
                    {user ? 'Güncelleniyor...' : 'Oluşturuluyor...'}
                  </>
                ) : (
                  <>
                    <Save size={18} className="mr-2" />
                    {user ? 'Güncelle' : 'Oluştur'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
        
        <style jsx>{`
          .overflow-y-auto::-webkit-scrollbar {
            width: 6px;
          }
          .overflow-y-auto::-webkit-scrollbar-track {
            background: #cbd5e1;
            border-radius: 10px;
          }
          .overflow-y-auto::-webkit-scrollbar-thumb {
            background: #1e3a8a;
            border-radius: 10px;
          }
          .overflow-y-auto::-webkit-scrollbar-thumb:hover {
            background: #1d4ed8;
          }
        `}</style>

      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating geometric shapes */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-blue-500/10 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-indigo-500/10 rounded-lg rotate-45 animate-bounce"></div>
        <div className="absolute bottom-32 left-40 w-28 h-28 bg-purple-500/10 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-cyan-500/10 rounded-lg rotate-12 animate-bounce delay-500"></div>
        
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        
        {/* Light effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className='text-left'>
              <h1 className="text-4xl font-bold text-white mb-2">{t('user_management')}</h1>
              <p className="text-xl text-gray-300">{t('user_management_description') || 'Sistem kullanıcılarını ve yetkilerini yönetin'}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {/* Export Button */}
              <button
                onClick={() => setShowExportModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg flex items-center shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Download size={18} className="mr-2" />
                {t('export')}
              </button>
              {/* Pending Approvals Button */}
              {/* <button
                onClick={() => setShowApprovalModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-lg flex items-center relative shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <UserCheck size={18} className="mr-2" />
                {t('pending_approvals') || 'Onay Bekleyenler'}
                {pendingUsers.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {pendingUsers.length}
                  </span>
                )}
              </button> */}
              {/* Approvals Button */}
              <button
                onClick={() => setShowMultiApprovalModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg flex items-center shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Mail size={18} className="mr-2" />
                Onaya Gönder
              </button>
              <button onClick={() => setShowAddModal(true)} className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg flex items-center shadow-lg hover:shadow-xl transition-all duration-200">
                <Plus size={18} className="mr-2" />
                {t('add_user')}
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center backdrop-blur-sm">
            <AlertCircle size={20} className="text-red-400 mr-3" />
            <div>
              <p className="text-red-300 font-medium">Hata</p>
              <p className="text-red-400 text-sm">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-300">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20 shadow-md hover:shadow-lg transition-all duration-200 group">
            <div className="flex items-center">
              <div className="p-2 bg-blue-500/30 rounded-lg group-hover:bg-blue-500/50 transition-all duration-200"><Users className="text-blue-200 group-hover:text-blue-100" size={20} /></div>
              <div className="ml-3"><p className="text-xs font-semibold text-white">{t('total')}</p><p className="text-xl font-bold text-white group-hover:text-blue-200 transition-colors duration-200">{stats.total}</p></div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20 shadow-md hover:shadow-lg transition-all duration-200 group">
            <div className="flex items-center">
              <div className="p-2 bg-emerald-500/30 rounded-lg group-hover:bg-emerald-500/50 transition-all duration-200"><CheckCircle className="text-emerald-200 group-hover:text-emerald-100" size={20} /></div>
              <div className="ml-3"><p className="text-xs font-semibold text-white">{t('active')}</p><p className="text-xl font-bold text-white group-hover:text-emerald-200 transition-colors duration-200">{stats.active}</p></div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg border border-white/20 shadow-md hover:shadow-lg transition-all duration-200 group">
            <div className="flex items-center">
              <div className="p-2 bg-red-500/30 rounded-lg group-hover:bg-red-500/50 transition-all duration-200"><XCircle className="text-red-200 group-hover:text-red-100" size={20} /></div>
              <div className="ml-3"><p className="text-xs font-semibold text-white">{t('inactive')}</p><p className="text-xl font-bold text-white group-hover:text-red-200 transition-colors duration-200">{stats.inactive}</p></div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg mb-8">
          <div className="p-6">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
              <div className="flex flex-col sm:flex-row flex-wrap gap-4 flex-1">
                <div className="relative min-w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300" size={20} />
                  <input
                    type="text"
                    placeholder={t('searchPlaceholder')}
                    className="pl-10 pr-4 py-3 bg-white/10 border border-gray-500 rounded-lg text-white font-semibold w-full focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 hover:bg-white/12 transition-all duration-200 placeholder-gray-300"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="px-4 py-3 bg-white/10 border border-gray-500 rounded-lg text-white font-semibold min-w-32 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 hover:bg-white/12 transition-all duration-200">
                  <option value="all" className="bg-gray-800 font-semibold">{t('accessPermission')}</option>
                  {roles.map(role => <option key={role.roleId} value={role.roleName} className="bg-gray-800 font-semibold">{role.roleName}</option>)}
                </select>

                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-3 bg-white/10 border border-gray-500 rounded-lg text-white font-semibold min-w-32 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 hover:bg-white/12 transition-all duration-200">
                  <option value="all" className="bg-gray-800 font-semibold">{t('allStatuses')}</option>
                  <option value="active" className="bg-gray-800 font-semibold">{t('active')}</option>
                  <option value="inactive" className="bg-gray-800 font-semibold">{t('inactive')}</option>
                </select>

                <select value={filterDepartment} onChange={(e) => setFilterDepartment(e.target.value)} className="px-4 py-3 bg-white/10 border border-gray-500 rounded-lg text-white font-semibold min-w-40 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 hover:bg-white/12 transition-all duration-200">
                  <option value="all" className="bg-gray-800 font-semibold">{t('allDepartments')}</option>
                  {departmentOptions.map(dep => <option key={dep} value={dep} className="bg-gray-800 font-semibold">{dep}</option>)}
                </select>

                <select value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} className="px-4 py-3 bg-white/10 border border-gray-500 rounded-lg text-white font-semibold min-w-32 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 hover:bg-white/12 transition-all duration-200">
                  <option value="all" className="bg-gray-800 font-semibold">{t('allLocations')}</option>
                  {locationOptions.map(loc => <option key={loc} value={loc} className="bg-gray-800 font-semibold">{loc}</option>)}
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    fetchUsers();
                    fetchPendingUsers();
                  }}
                  className="px-4 py-3 bg-white/10 border border-gray-500 text-white font-semibold rounded-lg hover:bg-white/15 hover:border-gray-400 focus:ring-2 focus:ring-blue-400 transition-all duration-200 shadow-lg"
                >
                  🔄 {t('refresh')}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full divide-y divide-white/20">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">{t('user')}</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">{t('accessPermission')}</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">{t('status')}</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">{t('department')}</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">{t('location')}</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">{t('creationDate')}</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="bg-transparent divide-y divide-white/10">
                {currentUsers.map((user) => (
                  <tr key={user.userId} className="hover:bg-white/10 hover:shadow-lg transition-all duration-300 group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="relative">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-4">
                            <span className="text-white font-semibold text-sm">
                              {user.fullName ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase() : (user.username || '').substring(0,2).toUpperCase()}
                            </span>
                          </div>
                          <button
                            onClick={() => openProfileModal(user)}
                            className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center transition-colors duration-200 shadow-lg"
                            title={t('viewProfile')}
                          >
                            <Eye size={12} className="text-white" />
                          </button>
                        </div>
                        <div className="text-left">
                          <div className="text-sm font-bold text-white">{user.fullName || user.username}</div>
                          <div className="text-sm font-semibold text-gray-100">{user.email}</div>
                          <div className="text-xs font-medium text-gray-200">@{user.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap">
                        {user.roles?.length ? user.roles.map(role => (
                          <div key={role.userRoleId}>{getRoleBadge(role.roleName)}</div>
                        )) : <span className="text-sm font-semibold text-gray-200">{t('noRoleAssigned')}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(user.status)}</td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-bold text-white">{user.department || t('notSpecified')}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-bold text-white">{user.location || t('notSpecified')}</div></td>
                    <td className="px-6 py-4 whitespace-nowrap"><span className="text-sm font-semibold text-gray-100">{formatDate(user.createdAt)}</span></td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setEditingUser(user); setShowEditModal(true); }} className="text-blue-400 hover:text-blue-200 p-2 rounded-lg hover:bg-blue-500/30 hover:shadow-md transition-all duration-200 transform hover:scale-105" title={t('editUser')}>
                          <Edit3 size={16} />
                        </button>
                        <button onClick={() => handleDeleteUser(user.userId)} className="text-red-400 hover:text-red-200 p-2 rounded-lg hover:bg-red-500/30 hover:shadow-md transition-all duration-200 transform hover:scale-105" title={t('deleteUser')}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white/5 px-6 py-4 flex items-center justify-between border-t border-white/20">
              <div className="flex-1 flex justify-between sm:hidden">
                <button onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))} disabled={currentPage === 1} className="px-4 py-2 border border-gray-600 rounded-lg bg-white/5 text-sm font-semibold text-white hover:bg-white/10 transition-all duration-200">{t('previous')}</button>
                <button onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))} disabled={currentPage === totalPages} className="ml-3 px-4 py-2 border border-gray-600 rounded-lg bg-white/5 text-sm font-semibold text-white hover:bg-white/10 transition-all duration-200">{t('next')}</button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">
                    <span className="font-bold">{indexOfFirstUser + 1}</span> - <span className="font-bold">{Math.min(indexOfLastUser, filteredUsers.length)}</span> {t('of')} <span className="font-bold">{filteredUsers.length}</span> {t('results')}
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-lg shadow-sm -space-x-px">
                    <button onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))} disabled={currentPage === 1} className="px-3 py-2 rounded-l-lg border border-gray-600 bg-white/5 text-sm font-semibold text-white hover:bg-white/10 transition-all duration-200">{t('previous')}</button>
                    {[...Array(totalPages)].map((_, i) => {
                      const page = i + 1;
                      if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                        return (
                          <button key={page} onClick={() => setCurrentPage(page)} className={`px-4 py-2 border text-sm font-semibold ${currentPage === page ? 'z-10 bg-blue-500/20 border-blue-500 text-blue-300' : 'bg-white/5 border-gray-600 text-white hover:bg-white/10'} transition-all duration-200`}>
                            {page}
                          </button>
                        );
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return <span key={page} className="px-4 py-2 border border-gray-600 bg-white/5 text-sm font-semibold text-white">...</span>;
                      }
                      return null;
                    })}
                    <button onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))} disabled={currentPage === totalPages} className="px-3 py-2 rounded-r-lg border border-gray-600 bg-white/5 text-sm font-semibold text-white hover:bg-white/10 transition-all duration-200">{t('next')}</button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Empty State */}
        {filteredUsers.length === 0 && !loading && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg p-12">
            <div className="text-center">
              <div className="mx-auto h-24 w-24 bg-white/10 rounded-full flex items-center justify-center mb-4">
                <Users className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t('noUsersFound')}</h3>
              <p className="text-gray-100 font-semibold mb-6">
                {users.length === 0 
                  ? t('noUsersCreated')
                  : t('adjustSearchCriteria')
                }
              </p>
              {users.length > 0 && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterRole('all');
                    setFilterStatus('all');
                    setFilterDepartment('all');
                    setFilterLocation('all');
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  {t('clearFilters')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <UserFormModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddUser}
        title="Yeni Kullanıcı Ekle"
      />
      <UserFormModal
        show={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingUser(null); }}
        onSubmit={handleEditUser}
        user={editingUser}
        title="Kullanıcı Düzenle"
      />
      
      {/* Pending Users Approval Modal */}
      <PendingUsersModal
        show={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
      />

      {/* Email Notification Modal */}
      <EmailNotificationModal
        show={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
      />

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Excel'e Aktar</h3>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('selectDepartment')}
              </label>
              <select
                value={selectedDepartmentForExport}
                onChange={(e) => setSelectedDepartmentForExport(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">{t('allDepartments')}</option>
                {departmentOptions.map(dep => (
                  <option key={dep} value={dep}>{dep}</option>
                ))}
              </select>
              
              <p className="text-sm text-gray-500 mt-2">
                {selectedDepartmentForExport === 'all' 
                  ? `${t('total')} ${users.length} ${t('usersWillBeExported')}`
                : `${users.filter(u => (u.department || '').trim() === selectedDepartmentForExport).length} ${t('usersWillBeExported')}`
                }
              </p>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                İptal
              </button>
              <button
                onClick={handleExportToExcel}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
              >
                <Download size={16} className="mr-2" />
                Aktar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi Approval Modal */}
      <MultiApprovalModal
        show={showMultiApprovalModal}
        onClose={() => setShowMultiApprovalModal(false)}
        users={users}
      />

      {/* Profile Modal */}
      {showProfileModal && selectedUserProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <User className="mr-3 text-blue-600" size={28} />
                {t('userProfile')}
              </h2>
              <button
                onClick={closeProfileModal}
                className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {/* User Basic Info */}
              <div className="flex items-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-6">
                  <span className="text-white font-bold text-2xl">
                    {selectedUserProfile.fullName 
                      ? selectedUserProfile.fullName.split(' ').map(n => n[0]).join('').toUpperCase() 
                      : selectedUserProfile.username.substring(0, 2).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {selectedUserProfile.fullName || selectedUserProfile.username}
                  </h3>
                  <p className="text-gray-600 text-lg">@{selectedUserProfile.username}</p>
                  <div className="mt-2">{getStatusBadge(selectedUserProfile.status)}</div>
                </div>
              </div>

              {/* User Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                    <Mail className="text-blue-600 mr-3" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">E-posta</p>
                      <p className="text-gray-900 font-semibold">{selectedUserProfile.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                    <Building className="text-green-600 mr-3" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">{t('department')}</p>
                      <p className="text-gray-900 font-semibold">{selectedUserProfile.department || t('notSpecified')}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                    <MapPin className="text-red-600 mr-3" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">{t('location')}</p>
                      <p className="text-gray-900 font-semibold">{selectedUserProfile.location || t('notSpecified')}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                    <Calendar className="text-purple-600 mr-3" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-500">{t('creationDate')}</p>
                      <p className="text-gray-900 font-semibold">{formatDate(selectedUserProfile.createdAt)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* User Roles and Applications */}
              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <Shield className="mr-2 text-blue-600" size={20} />
                  Uygulama Erişimleri ve Roller
                </h4>
                
                {profileLoading ? (
                  <div className="text-center py-8">
                    <Loader2 size={32} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-600">Roller yükleniyor...</p>
                  </div>
                ) : userRoles.length > 0 ? (
                  <div className="space-y-4">
                    {Object.entries(
                      userRoles.reduce((acc, role) => {
                        const appName = role.applicationName || role.appName || 'Bilinmeyen Uygulama';
                        if (!acc[appName]) {
                          acc[appName] = [];
                        }
                        acc[appName].push(role);
                        return acc;
                      }, {})
                    ).map(([appName, appRoles]) => (
                      <div key={appName} className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
                        <div className="flex items-center mb-3">
                          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                            <Settings className="text-white" size={16} />
                          </div>
                          <h4 className="font-semibold text-gray-900 text-lg">{appName}</h4>
                        </div>
                        <div className="ml-13 space-y-2">
                          {appRoles.map((role, index) => (
                            <div key={index} className="bg-white rounded-md p-3 border border-gray-200 shadow-sm">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800 mr-3">
                                    {role.roleName}
                                  </span>
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Aktif
                                  </span>
                                </div>
                                {role.assignedAt && (
                                  <p className="text-xs text-gray-500 flex items-center">
                                    <Calendar size={12} className="mr-1" />
                                    {new Date(role.assignedAt).toLocaleDateString('tr-TR')}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Shield size={48} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">{t('noRoleAssigned')}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={closeProfileModal}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
