import React, { useMemo, useState, useEffect } from "react";
import {
  FileText,
  X,
  Save,
  ChevronDown,
  Check,
  Search,
  Download,
} from "lucide-react";
import * as XLSX from 'xlsx';
import { useLanguage } from '../contexts/LanguageContext';

// --- Çoklu Seçim Bileşeni ---
function MultiSelect({ options, selected, onChange, placeholder = "Seçiniz" }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  const toggle = (val) => {
    const exists = selected.includes(val);
    onChange(exists ? selected.filter((v) => v !== val) : [...selected, val]);
  };

  const selectedLabels = useMemo(
    () => options.filter((o) => selected.includes(o.value)).map((o) => o.label),
    [options, selected]
  );

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full border border-gray-300 rounded-lg p-2 text-left bg-white hover:bg-gray-50 flex justify-between items-center"
      >
        <span className="truncate">
          {selectedLabels.length > 0 ? selectedLabels.join(", ") : placeholder}
        </span>
        <ChevronDown size={16} className="text-gray-400" />
      </button>

      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {options.length === 0 ? (
            <div className="p-2 text-sm text-gray-500">{t('no_options')}</div>
          ) : (
            options.map((opt) => {
              const checked = selected.includes(opt.value);
              return (
                <div
                  key={opt.value}
                  onClick={() => toggle(opt.value)}
                  className="flex items-center p-2 hover:bg-gray-100 cursor-pointer"
                >
                  <div
                    className={`mr-2 flex h-4 w-4 items-center justify-center rounded border ${
                      checked
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    {checked && <Check size={12} />}
                  </div>
                  <span className="text-sm">{opt.label}</span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// --- DUMMY PROJE / KLASÖR VERİLERİ ---
const APP_ITEMS = {
  Jira: [
    { label: "DE-ERP", value: "DE-ERP" },
    { label: "DE-HR", value: "DE-HR" },
    { label: "DE-QA", value: "DE-QA" },
  ],
  "File Server": [
    { label: "\\\\fs01\\Finans", value: "\\\\fs01\\Finans" },
    { label: "\\\\fs01\\Projeler", value: "\\\\fs01\\Projeler" },
  ],
  QDMS: [
    { label: "Kalite El Kitabı", value: "Kalite El Kitabı" },
    { label: "Prosedürler", value: "Prosedürler" },
  ],
  Sharepoint: [
    { label: "İnsan Kaynakları", value: "İnsan Kaynakları" },
    { label: "Projeler", value: "Projeler" },
    { label: "Kalite", value: "Kalite" },
  ],
};

export default function AccessManagement() {
  const { t } = useLanguage();
  const API_BASE_URL =
    "https://localhost:7295/api";

  const [users, setUsers] = useState([]);
  const [apps, setApps] = useState([]);
  const [assetPermissions, setAssetPermissions] = useState([]);

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [userRoles, setUserRoles] = useState([]);
  
  // Filtreleme state'leri
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filteredRoles, setFilteredRoles] = useState([]);
  
  // Excel export state'leri
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedDepartmentForExport, setSelectedDepartmentForExport] = useState('all');

  const [projects, setProjects] = useState([]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editRole, setEditRole] = useState(null);

  // --- USERS çek ---
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/Users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("User fetch error", err);
    }
  };

  // --- APPS çek ---
  const fetchApps = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/Applications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setApps(data);
    } catch (err) {
      console.error("Apps fetch error", err);
    }
  };

  // --- Permissions (RolePermission) çek ---
  const fetchAppPermissions = async (appName) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${API_BASE_URL}/RolePermission/by-app-name/${appName}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      setAssetPermissions(data);
    } catch (err) {
      console.error("Permission fetch error", err);
      setAssetPermissions([]);
    }
  };

  // --- UserRoles çek ---
  const fetchUserRoles = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/UserRole`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("UserRole fetch failed");
      const data = await res.json();
      setUserRoles(data);
    } catch (err) {
      console.error("UserRole fetch error", err);
      setUserRoles([]);
    }
  };

  const handleEdit = async (role) => {
    const selectedProjectIds = role.projects?.map(p => p.projectId.toString()) || [];

    setEditRole({
      ...role,
      selectedProjectIds,
      selectedRoleId: role.roleId?.toString() || null
    });

    // App bul
    const app = apps.find(a => a.appId === role.appId);
    if (app) {
      // Projeleri getir
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/Projects/by-app/${app.appId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setProjects(
          data.map((p) => ({
            label: p.projectName,
            value: p.projectId.toString(),
          }))
        );
        setSelectedItems([]);
      } catch (err) {
        console.error("Edit projeler fetch error", err);
        setProjects([]);
      }

      // izinleri getir
      fetchAppPermissions(app.appName);
    }

    setShowEditModal(true);
  };

  const handleDelete = async (userRoleId) => {
    if (!window.confirm("Bu rolü silmek istediğinize emin misiniz?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/UserRole/${userRoleId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Silme başarısız");
      alert("Rol silindi");
      fetchUserRoles(); // tabloyu yenile
    } catch (err) {
      console.error("Delete error", err);
      alert("Hata: " + err.message);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchApps();
    fetchUserRoles();
  }, []);

  useEffect(() => {
    if (selectedApp?.appId) {
      // Projeleri çek
      const fetchProjects = async () => {
        try {
          const token = localStorage.getItem("token");
          const res = await fetch(`${API_BASE_URL}/Projects/by-app/${selectedApp.appId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) throw new Error("Projeler alınamadı");
          const data = await res.json();
          setProjects(
            data.map((p) => ({
              label: p.projectName,
              value: p.projectId.toString(),
            }))
          );
        } catch (err) {
          console.error(err);
          setProjects([]);
        }
      };

      fetchProjects();
      fetchAppPermissions(selectedApp.appName); // senin mevcut fonksiyon
    } else {
      setProjects([]);
      setAssetPermissions([]);
    }
  }, [selectedApp]);

  // AccessManagement.js içinde handleSaveRequest
  const handleSaveRequest = async () => {
    if (!selectedUser || !selectedApp || selectedPerms.length === 0) {
      alert("Lütfen tüm alanları doldurun!");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      for (const permId of selectedPerms) {
        const role = assetPermissions.find(
          (p) => p.rolePermissionId.toString() === permId
        );
        if (!role) continue;

        // 🔥 Burada payload’a projectIds ekledik
        const payload = {
          userId: parseInt(selectedUser),
          roleId: role.roleId,
          appId: selectedApp.appId,
          projectIds: selectedItems.map((id) => parseInt(id)), // ✅ projeler
          expiresAt: null,
        };

        const res = await fetch(`${API_BASE_URL}/UserRole`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          throw new Error("UserRole kaydı başarısız");
        }
      }

      alert("Yetki başarıyla kaydedildi!");
      setShowRequestModal(false);
      setSelectedUser("");
      setSelectedApp(null);
      setSelectedItems([]); // ✅ projeleri de sıfırlıyorsun
      setSelectedPerms([]);
      fetchUserRoles();
    } catch (err) {
      console.error(err);
      alert("Hata oluştu: " + err.message);
    }
  };

  // --- Gruplanmış roller ---
  const groupedRoles = useMemo(() => {
    const grouped = {};
    userRoles.forEach((role) => {
      const key = `${role.userId}-${role.appId}`;
      if (!grouped[key]) {
        // Kullanıcı bilgilerini users array'inden çek
        const user = users.find(u => u.userId === role.userId);
        grouped[key] = { 
          ...role, 
          roles: [],
          department: user?.department || '',
          location: user?.location || '',
          fullName: user?.fullName || '',
          email: user?.email || ''
        };
      }
      grouped[key].roles.push(role.roleName);
    });
    return Object.values(grouped);
  }, [userRoles, users]);

  // --- Dinamik seçenekler ---
  const departmentOptions = Array.from(
    new Set(users.map(u => (u.department || '').trim()).filter(Boolean))
  ).sort();

  const locationOptions = Array.from(
    new Set(users.map(u => (u.location || '').trim()).filter(Boolean))
  ).sort();

  // --- Filtreleme mantığı ---
  useEffect(() => {
    let filtered = [...groupedRoles];

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(role =>
        (role.username || '').toLowerCase().includes(q) ||
        (role.fullName || '').toLowerCase().includes(q) ||
        (role.email || '').toLowerCase().includes(q) ||
        (role.department || '').toLowerCase().includes(q) ||
        (role.location || '').toLowerCase().includes(q)
      );
    }

    if (filterDepartment !== 'all') {
      filtered = filtered.filter(role => (role.department || '').trim() === filterDepartment);
    }

    if (filterLocation !== 'all') {
      filtered = filtered.filter(role => (role.location || '').trim() === filterLocation);
    }

    setFilteredRoles(filtered);
  }, [groupedRoles, searchTerm, filterDepartment, filterLocation]);

  // Excel Export Function
  const handleExportToExcel = () => {
    let dataToExport = filteredRoles;
    
    // Filter by department if selected
    if (selectedDepartmentForExport !== 'all') {
      dataToExport = filteredRoles.filter(role => 
        (role.department || '').trim() === selectedDepartmentForExport
      );
    }

    // Prepare data for Excel
    const excelData = dataToExport.map(role => ({
      'Kullanıcı Adı': role.username || '',
      'Ad Soyad': role.fullName || '',
      'E-posta': role.email || '',
      'Departman': role.department || '',
      'Lokasyon': role.location || '',
      'Uygulama': role.appName || '',
      'Roller': role.roles?.join(', ') || '',
      'Projeler': role.projects?.map(p => p.projectName).join(', ') || '',
      'Atama Tarihi': role.assignedDate ? new Date(role.assignedDate).toLocaleDateString('tr-TR') : '',
      'Geçerlilik Tarihi': role.expiryDate ? new Date(role.expiryDate).toLocaleDateString('tr-TR') : ''
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const colWidths = [
      { wch: 15 }, // Kullanıcı Adı
      { wch: 20 }, // Ad Soyad
      { wch: 25 }, // E-posta
      { wch: 15 }, // Departman
      { wch: 15 }, // Lokasyon
      { wch: 15 }, // Uygulama
      { wch: 25 }, // Roller
      { wch: 15 }, // Atama Tarihi
      { wch: 15 }  // Geçerlilik Tarihi
    ];
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Erişim_Yetkileri');

    // Generate filename
    const departmentText = selectedDepartmentForExport === 'all' ? 'Tum_Departmanlar' : selectedDepartmentForExport.replace(/\s+/g, '_');
    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `Erisim_Yetkileri_${departmentText}_${timestamp}.xlsx`;

    // Save file
    XLSX.writeFile(wb, filename);
    
    // Close modal
    setShowExportModal(false);
    setSelectedDepartmentForExport('all');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      <div className="relative z-10 max-w-full mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-white">{t('access_management_title')}</h1>
          <div className="flex gap-3">
            {/* Export Button */}
            <button
              onClick={() => setShowExportModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg flex items-center shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Download size={18} className="mr-2" />
              {t('export_to_excel')}
            </button>
            <button
              onClick={() => setShowRequestModal(true)}
              className="px-6 py-3 bg-yellow-600 text-white font-semibold rounded-lg hover:bg-yellow-700 flex items-center gap-2"
            >
              <FileText size={20} />
              {t('new_access_request')}
            </button>
          </div>
        </div>

        {/* Filtreleme Bölümü */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg p-6 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Arama Kutusu */}
            <div className="relative flex-1 min-w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300" size={20} />
              <input
                type="text"
                placeholder={t('search_access_placeholder')}
                className="pl-10 pr-4 py-3 bg-white/10 border border-gray-500 rounded-lg text-white font-semibold w-full focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 hover:bg-white/12 transition-all duration-200 placeholder-gray-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Departman Filtresi */}
            <select 
              value={filterDepartment} 
              onChange={(e) => setFilterDepartment(e.target.value)} 
              className="px-4 py-3 bg-white/10 border border-gray-500 rounded-lg text-white font-semibold min-w-40 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 hover:bg-white/12 transition-all duration-200"
            >
              <option value="all" className="bg-gray-800 font-semibold">{t('all_departments')}</option>
              {departmentOptions.map(dep => (
                <option key={dep} value={dep} className="bg-gray-800 font-semibold">{dep}</option>
              ))}
            </select>

            {/* Lokasyon Filtresi */}
            <select 
              value={filterLocation} 
              onChange={(e) => setFilterLocation(e.target.value)} 
              className="px-4 py-3 bg-white/10 border border-gray-500 rounded-lg text-white font-semibold min-w-32 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/15 hover:bg-white/12 transition-all duration-200"
            >
              <option value="all" className="bg-gray-800 font-semibold">{t('all_locations')}</option>
              {locationOptions.map(loc => (
                <option key={loc} value={loc} className="bg-gray-800 font-semibold">{loc}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg mx-6 my-8">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-white/20">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                  {t('user_column')}
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                  {t('department')}
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                  {t('application')}
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                  {t('projects')}
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                  {t('roles')}
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                  {t('assignment_date')}
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                  {t('validity')}
                </th>
                <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                  {t('actions')}
                </th>
              </tr>
            </thead>

            <tbody className="bg-transparent divide-y divide-white/10">
              {filteredRoles.map((role) => (
                <tr
                  key={`${role.userId}-${role.appId}`}
                  className="hover:bg-white/10 hover:shadow-lg transition-all duration-300 group"
                >
                  {/* Kullanıcı */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-3">
                        <span className="text-white font-semibold text-sm">
                          {role.username?.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="text-left">
                        <div className="text-sm font-bold text-white">{role.username}</div>
                      </div>
                    </div>
                  </td>

                  {/* Departman */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-100">{role.department || "—"}</div>
                  </td>

                  {/* Uygulama */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-white">{role.appName || "—"}</div>
                  </td>

                  {/* Projeler */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {role.projects && role.projects.length > 0 ? (
                      role.projects.map((p, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center px-2.5 py-1 mr-1 mb-1 rounded-full text-xs font-medium border bg-green-100/10 text-green-200 border-green-300/20"
                        >
                          {p.projectName}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>

                  {/* Roller */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {role.roles.map((r, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-2.5 py-1 mr-1 mb-1 rounded-full text-xs font-medium border bg-purple-100/10 text-purple-200 border-purple-300/20"
                      >
                        {r}
                      </span>
                    ))}
                  </td>

                  {/* Atama Tarihi */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-gray-100">
                      {role.assignedAt
                        ? new Date(role.assignedAt).toLocaleDateString("tr-TR")
                        : "—"}
                    </span>
                  </td>

                  {/* Geçerlilik */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-gray-100">
                      {role.expiresAt
                        ? new Date(role.expiresAt).toLocaleDateString("tr-TR")
                        : t('unlimited')}
                    </span>
                  </td>

                  {/* İşlemler */}
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(role)}
                        className="text-blue-400 hover:text-blue-200 p-2 rounded-lg hover:bg-blue-500/30 hover:shadow-md transition-all duration-200 transform hover:scale-105"
                      >
                        {t('edit')}
                      </button>
                      <button
                        onClick={() => handleDelete(role.userRoleId)}
                        className="text-red-400 hover:text-red-200 p-2 rounded-lg hover:bg-red-500/30 hover:shadow-md transition-all duration-200 transform hover:scale-105"
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">{t('new_access_request')}</h2>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Kullanıcı */}
              <div>
                <label className="block text-sm font-medium mb-2">{t('user_column')}</label>
                <select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="w-full border rounded-lg p-2"
                >
                  <option value="">{t('select_user')}</option>
                  {users.map((u) => (
                    <option key={u.userId} value={u.userId}>
                      {u.fullName || u.username}
                    </option>
                  ))}
                </select>
              </div>

              {/* App */}
              <div>
                <label className="block text-sm font-medium mb-2">{t('application')}</label>
                <select
                  value={selectedApp?.appId || ""}
                  onChange={(e) =>
                    setSelectedApp(apps.find((a) => a.appId === parseInt(e.target.value)))
                  }
                  className="w-full border rounded-lg p-2"
                >
                  <option value="">{t('select_application')}</option>
                  {apps.map((a) => (
                    <option key={a.appId} value={a.appId}>
                      {a.appName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Projeler / Klasörler (dummy) */}
              {selectedApp && projects.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {selectedApp.appName} Projeleri
                  </label>
                  <MultiSelect
                    options={projects}
                    selected={selectedItems}
                    onChange={setSelectedItems}
                    placeholder={t('select_items')}
                  />
                </div>
              )}

              {/* Roller & İzinler */}
              {selectedApp && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {selectedApp.appName} Roller & İzinler
                  </label>
                  <MultiSelect
                    options={assetPermissions.map((p) => ({
                      label: `${p.roleName} → ${p.permissionName} (${p.permissionType})`,
                      value: p.rolePermissionId.toString(),
                    }))}
                    selected={selectedPerms}
                    onChange={setSelectedPerms}
                    placeholder={t('select_role_permission')}
                  />
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={handleSaveRequest}
                  disabled={!selectedUser || !selectedApp || selectedPerms.length === 0}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"
                >
                  <Save size={16} />
                  {t('save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Excel Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t('export_to_excel')}</h3>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('select_department')}
              </label>
              <select
                value={selectedDepartmentForExport}
                onChange={(e) => setSelectedDepartmentForExport(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">{t('all_departments')}</option>
                {departmentOptions.map(dep => (
                  <option key={dep} value={dep}>{dep}</option>
                ))}
              </select>
              
              <p className="text-sm text-gray-500 mt-2">
                {selectedDepartmentForExport === 'all' 
                  ? `${t('total')} ${filteredRoles.length} ${t('total_access_rights')}`
                  : `${filteredRoles.filter(role => (role.department || '').trim() === selectedDepartmentForExport).length} ${t('total_access_rights')}`
                }
              </p>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleExportToExcel}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
              >
                <Download size={16} className="mr-2" />
                {t('export')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Yetki Düzenle</h2>
              <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Kullanıcı */}
              <div>
                <label className="block text-sm font-medium mb-2">Kullanıcı</label>
                <select
                  value={editRole?.userId || ""}
                  onChange={(e) => setEditRole({ ...editRole, userId: parseInt(e.target.value) })}
                  className="w-full border rounded-lg p-2"
                >
                  {users.map((u) => (
                    <option key={u.userId} value={u.userId}>
                      {u.fullName || u.username}
                    </option>
                  ))}
                </select>
              </div>

              {/* Uygulama */}
              <div>
                <label className="block text-sm font-medium mb-2">Uygulama</label>
                <select
                  value={editRole?.appId || ""}
                  onChange={(e) => {
                    const app = apps.find(a => a.appId === parseInt(e.target.value));
                    setEditRole({ ...editRole, appId: app.appId });
                    fetchAppPermissions(app.appName);
                  }}
                  className="w-full border rounded-lg p-2"
                >
                  {apps.map((a) => (
                    <option key={a.appId} value={a.appId}>{a.appName}</option>
                  ))}
                </select>
              </div>

              {/* Projeler */}
              {projects.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-2">Projeler</label>
                  <MultiSelect
                    options={projects}
                    selected={editRole?.selectedProjectIds || []}   // ✅ seçili projeler
                    onChange={(vals) =>
                      setEditRole({
                        ...editRole,
                        selectedProjectIds: vals,
                        projects: vals.map(v => ({
                          projectId: parseInt(v),
                          projectName: projects.find(p => p.value === v)?.label || ""
                        }))
                      })
                    }
                    placeholder="Projeleri seçin"
                  />
                </div>
              )}

              {/* Roller */}
              <div>
                <label className="block text-sm font-medium mb-2">Rol & İzin</label>
                <MultiSelect
                  options={assetPermissions.map((p) => ({
                    label: `${p.roleName} → ${p.permissionName} (${p.permissionType})`,
                    value: p.roleId.toString(),
                  }))}
                  selected={editRole?.selectedRoleId ? [editRole.selectedRoleId] : []}  // ✅ seçili rol
                  onChange={(vals) =>
                    setEditRole({
                      ...editRole,
                      selectedRoleId: vals[0],
                      roleId: parseInt(vals[0])
                    })
                  }
                  placeholder="Rol seçin"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={async () => {
                    const token = localStorage.getItem("token");
                    const payload = {
                      userId: editRole.userId,
                      roleId: editRole.roleId,
                      appId: editRole.appId,
                      expiresAt: editRole.expiresAt,
                      projectIds: editRole.projects?.map(p => p.projectId) || []
                    };

                    const res = await fetch(`${API_BASE_URL}/UserRole/${editRole.userRoleId}`, {
                      method: "PUT",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                      },
                      body: JSON.stringify(payload),
                    });

                    if (!res.ok) {
                      alert("Güncelleme başarısız!");
                      return;
                    }

                    setShowEditModal(false);
                    fetchUserRoles();
                  }}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
