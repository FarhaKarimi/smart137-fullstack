
import React from 'react';
import { MegaphoneIcon, ListIcon, UserIcon, LogOutIcon, LockIcon } from './icons.tsx';
import type { User } from '../types.ts';

interface HeaderProps {
    user: User | null;
    onGoHome: () => void;
    onGoToReports: () => void;
    onLogout: () => void;
    onChangePassword?: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onGoHome, onGoToReports, onLogout, onChangePassword }) => {
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto max-w-2xl p-4">
          <div className="flex items-center justify-between mb-2 sm:mb-0">
             <div className="flex items-center gap-3 cursor-pointer" onClick={onGoHome}>
                <div className="bg-blue-600 text-white p-2 rounded-lg">
                    <MegaphoneIcon className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-blue-800">سامانه ۱۳۷ هوشمند</h1>
                    <p className="text-sm text-slate-500 hidden sm:block">ارتباط مستقیم با شهرداری</p>
                </div>
             </div>

             {user && user.role !== 'ADMIN' && (
                 <div className="flex items-center gap-2">
                     <button 
                        onClick={onGoToReports}
                        className="flex items-center gap-1 text-slate-600 hover:text-blue-600 font-medium bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-md transition-colors"
                        title="گزارش‌های من"
                    >
                        <ListIcon className="w-5 h-5" />
                        <span className="hidden sm:inline">گزارش‌های من</span>
                    </button>
                 </div>
             )}
          </div>
          
          {user && (
              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="flex items-center gap-2 text-slate-700 text-sm">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                          <UserIcon className="w-4 h-4" />
                      </div>
                      <span>سلام، <span className="font-bold">{user.fullName}</span></span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                      {onChangePassword && (
                        <button 
                            onClick={onChangePassword}
                            className="flex items-center gap-1 text-slate-500 hover:text-blue-600 text-xs font-bold"
                            title="تغییر رمز عبور"
                        >
                            <LockIcon className="w-4 h-4" />
                            <span className="hidden sm:inline">رمز عبور</span>
                        </button>
                      )}
                      
                      <button 
                          onClick={onLogout}
                          className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs font-bold"
                      >
                          <LogOutIcon className="w-4 h-4" />
                          خروج
                      </button>
                  </div>
              </div>
          )}
      </div>
    </header>
  );
};

export default Header;
