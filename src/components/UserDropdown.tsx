import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, Circle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const UserDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, signOut, updateStatus } = useAuthStore();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleStatusChange = async (status: 'online' | 'away' | 'busy' | 'offline') => {
    await updateStatus(status);
    setIsOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    setIsOpen(false);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'online':
        return 'text-green-400';
      case 'away':
        return 'text-yellow-400';
      case 'busy':
        return 'text-red-400';
      case 'offline':
        return 'text-gray-400';
      default:
        return 'text-green-400';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'online':
        return 'Online';
      case 'away':
        return 'Away';
      case 'busy':
        return 'Busy';
      case 'offline':
        return 'Offline';
      default:
        return 'Online';
    }
  };

  if (!user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* User Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 p-2 text-gray-400 hover:text-blue-400 transition-colors duration-200 rounded-lg hover:bg-gray-800/50"
      >
        <div className="relative">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          {/* Status indicator */}
          <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-black ${
            user.status === 'online' ? 'bg-green-400' :
            user.status === 'away' ? 'bg-yellow-400' :
            user.status === 'busy' ? 'bg-red-400' :
            'bg-gray-400'
          }`} />
        </div>
        <div className="hidden md:block text-left">
          <div className="text-sm font-semibold text-gray-200">{user.name}</div>
          <div className={`text-xs font-medium ${getStatusColor(user.status)}`}>
            {getStatusText(user.status)}
          </div>
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-black/90 backdrop-blur-xl border border-gray-800/50 rounded-xl shadow-2xl z-50">
          {/* User Info */}
          <div className="p-4 border-b border-gray-800/50">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-black ${
                  user.status === 'online' ? 'bg-green-400' :
                  user.status === 'away' ? 'bg-yellow-400' :
                  user.status === 'busy' ? 'bg-red-400' :
                  'bg-gray-400'
                }`} />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-200">{user.name}</div>
                <div className="text-xs text-gray-400 font-medium">{user.email}</div>
              </div>
            </div>
          </div>

          {/* Status Options */}
          <div className="p-2">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-3 py-2">
              Set Status
            </div>
            {[
              { status: 'online', label: 'Online', color: 'text-green-400' },
              { status: 'away', label: 'Away', color: 'text-yellow-400' },
              { status: 'busy', label: 'Busy', color: 'text-red-400' },
              { status: 'offline', label: 'Offline', color: 'text-gray-400' }
            ].map(({ status, label, color }) => (
              <button
                key={status}
                onClick={() => handleStatusChange(status as any)}
                className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                  user.status === status 
                    ? 'bg-blue-500/20 text-blue-300' 
                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-gray-200'
                }`}
              >
                <Circle className={`w-3 h-3 ${color} fill-current`} />
                <span>{label}</span>
                {user.status === status && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-blue-400" />
                )}
              </button>
            ))}
          </div>

          {/* Menu Items */}
          <div className="p-2 border-t border-gray-800/50">
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800/50 hover:text-gray-200 rounded-lg transition-colors duration-200">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-colors duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDropdown;