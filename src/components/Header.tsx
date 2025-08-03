import React from 'react';
import { Brain, Settings, Bell } from 'lucide-react';
import UserDropdown from './UserDropdown';

const Header: React.FC = () => {
  return (
    <header className="h-16 bg-black/80 backdrop-blur-xl border-b border-gray-800/50 flex items-center justify-between px-6">
      {/* Left side - Logo and title */}
      <div className="flex items-center space-x-4">
        <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/20">
          <Brain className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-100 tracking-tight">
            AI Agent Orchestra
          </h1>
        </div>
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center space-x-3">
        <button className="p-2 text-gray-400 hover:text-blue-400 transition-colors duration-200 rounded-lg hover:bg-gray-800/50">
          <Bell className="w-5 h-5" />
        </button>
        <button className="p-2 text-gray-400 hover:text-blue-400 transition-colors duration-200 rounded-lg hover:bg-gray-800/50">
          <Settings className="w-5 h-5" />
        </button>
        <UserDropdown />
      </div>
    </header>
  );
};

export default Header;