import React, { useState, useEffect } from 'react';
import { 
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Menu,
  Sun,
  Moon,
  Globe
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Navbar = ({ onMenuToggle, isDarkMode, onThemeToggle, user, onLogout, onPageChange }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { currentLanguage, toggleLanguage, t } = useLanguage();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setShowUserMenu(false);
        setShowNotifications(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const notifications = [
    { id: 1, title: 'New user registered', time: '2 min ago', unread: true },
    { id: 2, title: 'System update completed', time: '1 hour ago', unread: true },
    { id: 3, title: 'Backup completed successfully', time: '3 hours ago', unread: false },
  ];

  const unreadCount = notifications.filter(n => n.unread).length;

  const handleLogout = async () => {
    setShowUserMenu(false);
    await onLogout();
  };

  return (
    <nav className="bg-gradient-to-r from-gray-800 to-gray-900 border-b border-l border-gray-600 px-4 py-3 flex items-center justify-between shadow-lg">
      
      {/* Left Side */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuToggle}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors lg:hidden text-white"
        >
          <Menu size={20} />
        </button>


      </div>

      {/* Right Side */}
      <div className="flex items-center space-x-4">
        
        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-white flex items-center space-x-1"
          title={currentLanguage === 'tr' ? 'Switch to English' : 'Türkçeye Geç'}
        >
          <Globe size={16} />
          <span className="text-sm font-medium">
            {currentLanguage === 'tr' ? 'TR' : 'EN'}
          </span>
        </button>

        {/* Theme Toggle */}
     

        {/* Notifications */}
        <div className="relative dropdown-container">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors relative text-white"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">{t('notifications')}</h3>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b border-gray-100 hover:bg-gray-50 ${
                      notification.unread ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {notification.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {notification.time}
                        </p>
                      </div>
                      {notification.unread && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1"></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-gray-200">
                <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                  {t('view_all_notifications')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative dropdown-container">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <User size={16} className="text-white" />
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-white">
                {user?.fullName || user?.username || 'User'}
              </p>
              <p className="text-xs text-gray-300">
                {user?.hasAdminRole ? t('administrator') : user?.roles?.join(', ') || t('user')}
              </p>
            </div>
            <ChevronDown size={16} className="text-gray-300" />
          </button>

          {/* User Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              <div className="py-2">
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} className="mr-3" />
                  {t('sign_out')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(showUserMenu || showNotifications) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowUserMenu(false);
            setShowNotifications(false);
          }}
        />
      )}
    </nav>
  );
};

export default Navbar;
