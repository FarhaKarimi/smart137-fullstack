import { Report, User, Role } from '../types.ts';

// تنظیمات اتصال به بک‌اند
const USE_REAL_API = true;
const API_BASE_URL = 'http://localhost:8080/api';

// --- MOCK DATA HELPERS (برای حالت بدون بک‌اند) ---
const STORAGE_KEYS = {
    USERS: 'smart137_users',
    REPORTS: 'smart137_reports',
};

const getLocal = (key: string) => JSON.parse(localStorage.getItem(key) || '[]');
const setLocal = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// ✅ این تابع باعث میشه همیشه user.id داشته باشیم
const normalizeUser = (u: any): User => ({
    id: u.id ?? u.phoneNumber,          // اگر id نبود، phoneNumber رو به عنوان id بذار
    phoneNumber: u.phoneNumber,
    fullName: u.fullName,
    role: u.role,
    password: u.password,
});

export const authService = {
    login: async (identifier: string, password: string): Promise<User> => {
        if (USE_REAL_API) {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phoneNumber: identifier, password })
            });
            if (!res.ok) throw new Error('نام کاربری یا رمز عبور اشتباه است.');
            const data = await res.json();
            return normalizeUser(data);
        } else {
            await delay(500);
            const users: User[] = getLocal(STORAGE_KEYS.USERS);

            if (!users.find(u => u.id === 'admin')) {
                const admin = { id: 'admin', phoneNumber: 'admin', fullName: 'مدیر سیستم', role: 'ADMIN' as Role, password: 'admin' };
                users.push(admin);
                setLocal(STORAGE_KEYS.USERS, users);
            }

            const user = users.find(u => u.phoneNumber === identifier || u.id === identifier);
            if (user && user.password === password) return user;
            throw new Error('نام کاربری یا رمز عبور اشتباه است.');
        }
    },

    register: async (user: User): Promise<User> => {
        if (USE_REAL_API) {
            const res = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(user)
            });
            if (!res.ok) throw new Error('ثبت نام با خطا مواجه شد.');
            const data = await res.json();
            return normalizeUser(data);
        } else {
            await delay(500);
            const users: User[] = getLocal(STORAGE_KEYS.USERS);
            if (users.find(u => u.phoneNumber === user.phoneNumber)) {
                return users.find(u => u.phoneNumber === user.phoneNumber)!;
            }
            users.push(user);
            setLocal(STORAGE_KEYS.USERS, users);
            return user;
        }
    },

    updatePassword: async (user: User, newPass: string): Promise<void> => {
        if (USE_REAL_API) {
            // ✅ اینجا هم اگر id نبود از phoneNumber استفاده کن
            const safeId = (user as any).id ?? user.phoneNumber;

            const res = await fetch(`${API_BASE_URL}/users/${safeId}/password`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: newPass })
            });
            if (!res.ok) throw new Error('خطا در تغییر رمز عبور');
        } else {
            await delay(300);
            const users: User[] = getLocal(STORAGE_KEYS.USERS);
            const updatedUsers = users.map(u => u.id === user.id ? { ...u, password: newPass } : u);
            setLocal(STORAGE_KEYS.USERS, updatedUsers);
        }
    },

    getAllUsers: async (): Promise<User[]> => {
        if (USE_REAL_API) {
            const res = await fetch(`${API_BASE_URL}/users`);
            const data = await res.json();
            return data.map(normalizeUser);
        } else {
            const users = getLocal(STORAGE_KEYS.USERS);
            if (!users.find((u: User) => u.id === 'admin')) {
                users.push({ id: 'admin', phoneNumber: 'admin', fullName: 'مدیر سیستم', role: 'ADMIN', password: 'admin' });
            }
            return users;
        }
    }
};

export const reportService = {
    getAll: async (): Promise<Report[]> => {
        if (USE_REAL_API) {
            const res = await fetch(`${API_BASE_URL}/reports`);
            const data = await res.json();
            return data.map((r: any) => ({
                ...r,
                createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
            }));
        } else {
            await delay(500);
            const reports = getLocal(STORAGE_KEYS.REPORTS);
            return reports.map((r: any) => ({
                ...r,
                createdAt: new Date(r.createdAt),
            }));
        }
    },

    // ✅ API جدید: گزارش‌های من
    getMine: async (userId: string): Promise<Report[]> => {
        if (USE_REAL_API) {
            const safeId = encodeURIComponent(userId.trim());
            const res = await fetch(`${API_BASE_URL}/reports/user/${safeId}`);
            const data = await res.json();
            return data.map((r: any) => ({
                ...r,
                createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
            }));
        } else {
            await delay(300);
            const reports = getLocal(STORAGE_KEYS.REPORTS);
            return reports
                .filter((r: any) => r.userId === userId)
                .map((r: any) => ({
                    ...r,
                    createdAt: new Date(r.createdAt),
                }));
        }
    },

    create: async (report: Report): Promise<Report> => {
        if (USE_REAL_API) {
            const res = await fetch(`${API_BASE_URL}/reports`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(report),
            });
            const saved = await res.json();

            // ✅ تبدیل تاریخ خروجی
            return {
                ...saved,
                createdAt: saved.createdAt ? new Date(saved.createdAt) : new Date(),
            };
        } else {
            await delay(800);
            const reports: Report[] = getLocal(STORAGE_KEYS.REPORTS);
            reports.unshift(report);
            setLocal(STORAGE_KEYS.REPORTS, reports);
            return report;
        }
    },

    update: async (report: Report): Promise<Report> => {
        if (USE_REAL_API) {
            const res = await fetch(`${API_BASE_URL}/reports/${report.trackingCode}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(report),
            });
            const updated = await res.json();

            // ✅ تبدیل تاریخ خروجی
            return {
                ...updated,
                createdAt: updated.createdAt ? new Date(updated.createdAt) : new Date(),
            };
        } else {
            await delay(400);
            const reports: Report[] = getLocal(STORAGE_KEYS.REPORTS);
            const index = reports.findIndex((r) => r.trackingCode === report.trackingCode);
            if (index !== -1) {
                reports[index] = report;
                setLocal(STORAGE_KEYS.REPORTS, reports);
            }
            return report;
        }
    },
};
