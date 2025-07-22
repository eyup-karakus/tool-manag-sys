import React from 'react';
import { 
  Activity,
  Home,
  Grid3X3,
  Shield,
  Building2,
  Users,
  Award,
  Monitor,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import daichiLogo from '../assets/daiichi-logo.png';

const Sidebar = ({ activeItem, onItemClick, isCollapsed, onToggleCollapse, user }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Home - Dashboard', icon: Home, enabled: true },
    { id: 'activity', label: 'Activity', icon: Activity, enabled: false }, // Disabled
    { id: 'applications', label: 'Applications', icon: Grid3X3, enabled: true },
    { id: 'authentications', label: 'Authentications', icon: Shield, enabled: true },
    { id: 'organizations', label: 'Organizations', icon: Building2, enabled: true },
    { id: 'user-management', label: 'User Management', icon: Users, enabled: true },
    { id: 'certificates', label: 'Certificates', icon: Award, enabled: false }, // Disabled
    { id: 'monitoring', label: 'Monitoring', icon: Monitor, enabled: false }, // Disabled
    { id: 'settings', label: 'Settings', icon: Settings, enabled: true }, // Disabled
  ];

  const handleItemClick = (item) => {
    if (item.enabled) {
      onItemClick(item.id);
    }
  };

  return (
    <div className={`bg-gray-900 text-white transition-all duration-300 ease-in-out ${
      isCollapsed ? 'w-16' : 'w-64'
    } min-h-screen flex flex-col`}>
      
      {/* Header - Navbar ile aynı yükseklikte */}
      <div className="px-4 py-3 border-b border-gray-700 h-[76px] flex items-center">
        <div className="flex items-center justify-between w-full">
          {!isCollapsed ? (
            <div className="flex items-center">
              <img 
                src={daichiLogo}
                alt="Daiichi Logo"
                className="h-8 w-auto mr-3"
              />
            </div>
          ) : (
            <div className="flex justify-center w-full">
              <button
                onClick={onToggleCollapse}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
          
          {!isCollapsed && (
            <button
              onClick={onToggleCollapse}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Menu Items */}
      <nav className={`flex-1 ${isCollapsed ? 'px-2 py-4' : 'p-4'}`}>
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            const isDisabled = !item.enabled;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => handleItemClick(item)}
                  disabled={isDisabled}
                  className={`w-full flex items-center transition-all duration-200 rounded-lg ${
                    isCollapsed 
                      ? 'justify-center p-3' 
                      : 'px-3 py-3'
                  } ${
                    isDisabled
                      ? 'text-gray-500 cursor-not-allowed opacity-50'
                      : isActive 
                        ? 'bg-blue-500 text-white' 
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                  title={isCollapsed ? item.label : ''}
                >
                  <Icon size={20} className="flex-shrink-0" />
                  {!isCollapsed && (
                    <span className="ml-3 text-sm font-medium">{item.label}</span>
                  )}
                  {isDisabled && !isCollapsed && (
                    <span className="ml-auto text-xs text-gray-500">(Soon)</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center mr-3">
              <Users size={16} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">
                {user?.fullName || user?.username || 'User'}
              </p>
              <p className="text-xs text-gray-400">
                {user?.email || 'user@company.com'}
              </p>
              {user?.hasAdminRole && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-600 text-white mt-1">
                  Admin
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
