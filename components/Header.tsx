import React from 'react';
import { UserSession } from '../types';

interface HeaderProps {
  title: string;
  user: UserSession | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, user, onLogout }) => {
  const getRoleName = () => {
    if (!user) return '';
    if (user.role === 'ADMIN') return 'Quản lý';
    if (user.role === 'TEACHER') return `GV: ${user.teacher?.name}`;
    if (user.role === 'STUDENT') return `HS: ${user.student?.name} - ${user.student?.class}`;
    return '';
  };

  return (
    <header className="bg-white shadow-sm px-4 py-3 flex justify-between items-center sticky top-0 z-50 border-b border-blue-100">
      <div className="flex items-center space-x-2">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
          <span className="text-xl">S</span>
        </div>
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-blue-700 leading-tight">{title}</h1>
          <span className="text-xs text-blue-400">Phòng chống bạo lực học đường</span>
        </div>
      </div>
      {user && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 font-medium bg-gray-100 px-3 py-1 rounded-full hidden sm:block">
            {getRoleName()}
          </span>
          <button 
            onClick={onLogout}
            className="text-sm text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg font-medium transition-colors shadow-sm"
          >
            Đăng xuất
          </button>
        </div>
      )}
    </header>
  );
};
