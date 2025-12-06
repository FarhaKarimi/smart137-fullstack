
import React, { useState } from 'react';
import { LockIcon, LoaderCircleIcon } from './icons.tsx';

interface ProfileModalProps {
    onClose: () => void;
    onUpdatePassword: (newPassword: string) => void;
    currentUserName: string;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ onClose, onUpdatePassword, currentUserName }) => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password.length < 4) {
            setError('رمز عبور باید حداقل ۴ کاراکتر باشد.');
            return;
        }

        if (password !== confirmPassword) {
            setError('تکرار رمز عبور مطابقت ندارد.');
            return;
        }

        setIsLoading(true);
        setTimeout(() => {
            onUpdatePassword(password);
            setIsLoading(false);
            setSuccess(true);
            setTimeout(onClose, 1500);
        }, 1000);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-sm overflow-hidden">
                <div className="bg-slate-50 p-4 border-b flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">تغییر رمز عبور</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
                </div>
                
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-6 bg-blue-50 p-3 rounded-lg">
                        <div className="bg-blue-200 p-2 rounded-full">
                            <LockIcon className="w-5 h-5 text-blue-700" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">حساب کاربری</p>
                            <p className="font-bold text-slate-800">{currentUserName}</p>
                        </div>
                    </div>

                    {success ? (
                        <div className="text-center py-4 text-green-600 font-bold">
                            رمز عبور با موفقیت تغییر یافت!
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">رمز عبور جدید</label>
                                <input 
                                    type="password" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition dir-ltr"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-1">تکرار رمز عبور جدید</label>
                                <input 
                                    type="password" 
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition dir-ltr"
                                />
                            </div>
                            
                            {error && <p className="text-sm text-red-500">{error}</p>}

                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition flex justify-center items-center"
                            >
                                {isLoading ? <LoaderCircleIcon className="animate-spin w-5 h-5" /> : 'ذخیره تغییرات'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfileModal;
