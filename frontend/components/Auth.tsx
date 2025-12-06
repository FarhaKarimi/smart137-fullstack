
import React, { useState } from 'react';
import { MegaphoneIcon, PhoneIcon, UserIcon, LoaderCircleIcon, LockIcon } from './icons.tsx';
import type { Role } from '../types.ts';

interface AuthProps {
    onLogin: (identifier: string, password: string, name: string, role: Role) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
    const [identifier, setIdentifier] = useState(''); // Phone or Username
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isAdminLogin, setIsAdminLogin] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Admin Validation
        if (isAdminLogin) {
            if (identifier.toLowerCase() !== 'admin') {
                setError('نام کاربری ادمین اشتباه است.');
                return;
            }
            if (password !== 'admin' && password.length < 1) { 
                // Allow logic to pass to App.tsx to check actual password, 
                // but strictly enforce "admin" username here for UX clarity
            }
        } else {
            // Citizen Validation
            if (!identifier || identifier.length < 10) {
                setError('لطفاً شماره موبایل معتبر وارد کنید.');
                return;
            }
            // For new users, name is required. For existing, we might skip, but let's keep it simple
            // We pass name to App, App decides if it's registration or login
        }

        if (!password) {
            setError('لطفاً رمز عبور را وارد کنید.');
            return;
        }

        setError('');
        setIsLoading(true);

        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            onLogin(identifier, password, name, isAdminLogin ? 'ADMIN' : 'CITIZEN');
        }, 800);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
            <div className={`bg-white p-8 rounded-xl shadow-xl w-full max-w-md border-t-4 ${isAdminLogin ? 'border-slate-800' : 'border-blue-600'} animate-fade-in`}>
                <div className="flex flex-col items-center mb-6">
                    <div className={`${isAdminLogin ? 'bg-slate-800' : 'bg-blue-100'} p-4 rounded-full mb-4 transition-colors duration-300`}>
                        {isAdminLogin ? (
                             <LockIcon className="w-12 h-12 text-white" />
                        ) : (
                             <MegaphoneIcon className="w-12 h-12 text-blue-600" />
                        )}
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 text-center">سامانه ۱۳۷ هوشمند</h1>
                    <p className="text-slate-500 mt-2 text-center">
                        {isAdminLogin ? 'پنل مدیریت شهری' : 'ورود / ثبت‌نام شهروندان'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="identifier" className="block text-sm font-medium text-slate-700 mb-1">
                            {isAdminLogin ? 'نام کاربری' : 'شماره موبایل'}
                        </label>
                        <div className="relative">
                            <input
                                id="identifier"
                                type={isAdminLogin ? "text" : "tel"}
                                placeholder={isAdminLogin ? "admin" : "0912..."}
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                className="w-full p-3 ps-10 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-left dir-ltr"
                            />
                            {isAdminLogin ? (
                                <UserIcon className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            ) : (
                                <PhoneIcon className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            )}
                        </div>
                    </div>

                    {!isAdminLogin && (
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
                                نام و نام خانوادگی <span className="text-xs text-slate-400">(برای ثبت نام)</span>
                            </label>
                            <div className="relative">
                                <input
                                    id="name"
                                    type="text"
                                    placeholder="مثال: علی محمدی"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full p-3 ps-10 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                />
                                <UserIcon className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            </div>
                        </div>
                    )}

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                            رمز عبور
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type="password"
                                placeholder="******"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full p-3 ps-10 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all dir-ltr"
                            />
                            <LockIcon className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2 pt-2">
                        <div 
                            className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors duration-300 ${isAdminLogin ? 'bg-slate-700' : 'bg-slate-200'}`}
                            onClick={() => {
                                setIsAdminLogin(!isAdminLogin);
                                setIdentifier('');
                                setPassword('');
                            }}
                        >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${isAdminLogin ? 'translate-x-0' : '-translate-x-6'}`}></div>
                        </div>
                        <span className="text-sm text-slate-600 cursor-pointer select-none" onClick={() => setIsAdminLogin(!isAdminLogin)}>
                            ورود به عنوان ادمین / اپراتور
                        </span>
                    </div>

                    {error && (
                        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100 text-center font-medium">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-4 transition-colors flex justify-center items-center gap-2 ${isAdminLogin ? 'bg-slate-800 hover:bg-slate-900 focus:ring-slate-400' : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-200'}`}
                    >
                        {isLoading ? (
                            <>
                                <LoaderCircleIcon className="animate-spin w-5 h-5" />
                                <span>در حال بررسی...</span>
                            </>
                        ) : (
                            <>
                                <LockIcon className="w-5 h-5" />
                                <span>{isAdminLogin ? 'ورود به پنل مدیریت' : 'ورود / ثبت نام'}</span>
                            </>
                        )}
                    </button>
                    
                    {!isAdminLogin && (
                        <p className="text-xs text-slate-400 text-center mt-2">
                            اگر حساب ندارید، با وارد کردن نام و رمز عبور جدید، حساب شما ساخته می‌شود.
                        </p>
                    )}
                </form>
            </div>
        </div>
    );
};

export default Auth;
