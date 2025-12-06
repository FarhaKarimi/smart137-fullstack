
import React, { useState } from 'react';
import type { Report, DepartmentKey, User } from '../types.ts';
import { ReportStatusEnum } from '../types.ts';
import { ISSUE_TYPES, REPORT_STATUSES, DEPARTMENTS } from '../constants.ts';
import { 
    DashboardIcon, ListIcon, ChartIcon, CheckIcon, AlertTriangleIcon, 
    SirenIcon, PhoneIcon, MapPinIcon, BriefcaseIcon, UserIcon 
} from './icons.tsx';
import ReportForm from './ReportForm.tsx';

interface AdminDashboardProps {
    reports: Report[];
    users: User[];
    onUpdateReport: (report: Report) => void;
    onManualSubmit: (reportData: Omit<Report, 'trackingCode' | 'status' | 'createdAt' | 'userId'>) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ reports, users, onUpdateReport, onManualSubmit }) => {
    const [activeTab, setActiveTab] = useState<'dashboard' | 'reports' | 'users' | 'manual_entry'>('dashboard');
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);

    // Stats Calculations
    const totalReports = reports.length;
    const completedReports = reports.filter(r => r.status === ReportStatusEnum.COMPLETED).length;
    const pendingReports = reports.filter(r => [ReportStatusEnum.SUBMITTED, ReportStatusEnum.INVESTIGATING, ReportStatusEnum.ASSIGNED].includes(r.status)).length;
    const urgentReports = reports.filter(r => r.isUrgent && r.status !== ReportStatusEnum.COMPLETED && r.status !== ReportStatusEnum.CANCELLED).length;

    const handleStatusChange = (status: ReportStatusEnum) => {
        if (!selectedReport) return;
        
        let updatedReport = { ...selectedReport, status };
        
        // SMS Notification Simulation
        if (selectedReport.receiveSms) {
            alert(`پیامک به شماره ${selectedReport.contactPhone || 'کاربر'} ارسال شد: وضعیت گزارش شما به «${REPORT_STATUSES[status].label}» تغییر یافت.`);
        }

        onUpdateReport(updatedReport);
        setSelectedReport(updatedReport);
    };

    const handleAssignUnit = (unitKey: DepartmentKey) => {
        if (!selectedReport) return;
        
        const updatedReport = { 
            ...selectedReport, 
            assignedUnit: unitKey,
            status: ReportStatusEnum.ASSIGNED 
        };
        
        if (selectedReport.receiveSms) {
            alert(`پیامک به کاربر ارسال شد: گزارش شما به واحد «${DEPARTMENTS.find(d => d.key === unitKey)?.label}» ارجاع داده شد.`);
        }

        onUpdateReport(updatedReport);
        setSelectedReport(updatedReport);
    };

    const renderDashboard = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-slate-500 text-sm">کل گزارش‌ها</p>
                        <h3 className="text-2xl font-bold text-slate-800">{totalReports}</h3>
                    </div>
                    <DashboardIcon className="w-8 h-8 text-blue-100 text-slate-200" />
                </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-yellow-500">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-slate-500 text-sm">در حال بررسی/انجام</p>
                        <h3 className="text-2xl font-bold text-yellow-600">{pendingReports}</h3>
                    </div>
                    <BriefcaseIcon className="w-8 h-8 text-yellow-100" />
                </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-green-500">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-slate-500 text-sm">تکمیل شده</p>
                        <h3 className="text-2xl font-bold text-green-600">{completedReports}</h3>
                    </div>
                    <CheckIcon className="w-8 h-8 text-green-100" />
                </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-red-500">
                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-slate-500 text-sm">اورژانسی فعال</p>
                        <h3 className="text-2xl font-bold text-red-600">{urgentReports}</h3>
                    </div>
                    <SirenIcon className="w-8 h-8 text-red-100" />
                </div>
            </div>

            {/* Mock Chart Area */}
            <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-lg shadow-sm mt-4">
                <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <ChartIcon className="w-5 h-5"/>
                    آمار پراکندگی مشکلات
                </h3>
                <div className="h-40 flex items-end gap-2 justify-around border-b border-slate-200 pb-2">
                    {ISSUE_TYPES.slice(0, 5).map(type => {
                        const count = reports.filter(r => r.issueType === type.key).length;
                        const height = Math.max(10, count * 10) + '%';
                        return (
                            <div key={type.key} className="flex flex-col items-center gap-2 group w-full">
                                <div 
                                    className="w-full max-w-[40px] bg-blue-500 rounded-t hover:bg-blue-600 transition-all relative" 
                                    style={{ height: height }}
                                >
                                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-slate-600">{count}</span>
                                </div>
                                <span className="text-[10px] text-slate-500 text-center truncate w-full">{type.label}</span>
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-lg shadow-sm mt-4">
                 <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <MapPinIcon className="w-5 h-5"/>
                    مناطق پرتکرار
                </h3>
                <ul className="space-y-3">
                    <li className="flex justify-between text-sm border-b pb-2">
                        <span>منطقه ۶ - خیابان ولیعصر</span>
                        <span className="bg-red-100 text-red-700 px-2 rounded-full text-xs">۱۲ گزارش</span>
                    </li>
                    <li className="flex justify-between text-sm border-b pb-2">
                        <span>منطقه ۲ - سعادت آباد</span>
                        <span className="bg-yellow-100 text-yellow-700 px-2 rounded-full text-xs">۸ گزارش</span>
                    </li>
                    <li className="flex justify-between text-sm">
                        <span>منطقه ۱۰ - خیابان رودکی</span>
                        <span className="bg-blue-100 text-blue-700 px-2 rounded-full text-xs">۵ گزارش</span>
                    </li>
                </ul>
            </div>
        </div>
    );

    const renderReportsList = () => (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                    <thead className="bg-slate-50 border-b">
                        <tr>
                            <th className="p-4 font-semibold text-slate-600">کد پیگیری</th>
                            <th className="p-4 font-semibold text-slate-600">نوع مشکل</th>
                            <th className="p-4 font-semibold text-slate-600">وضعیت</th>
                            <th className="p-4 font-semibold text-slate-600">تاریخ</th>
                            <th className="p-4 font-semibold text-slate-600">عملیات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {reports.sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime()).map(report => {
                             const statusInfo = REPORT_STATUSES[report.status];
                             const issue = ISSUE_TYPES.find(i => i.key === report.issueType);
                             return (
                                <tr key={report.trackingCode} className={`hover:bg-slate-50 ${report.isUrgent ? 'bg-red-50/50' : ''}`}>
                                    <td className="p-4 font-mono">
                                        {report.trackingCode}
                                        {report.isUrgent && <span className="mr-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">فوری</span>}
                                    </td>
                                    <td className="p-4">{issue?.label}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            report.status === ReportStatusEnum.COMPLETED ? 'bg-green-100 text-green-700' :
                                            report.status === ReportStatusEnum.CANCELLED ? 'bg-slate-200 text-slate-600' :
                                            'bg-yellow-100 text-yellow-700'
                                        }`}>
                                            {statusInfo.label}
                                        </span>
                                    </td>
                                    <td className="p-4 text-slate-500">{report.createdAt.toLocaleDateString('fa-IR')}</td>
                                    <td className="p-4">
                                        <button 
                                            onClick={() => setSelectedReport(report)}
                                            className="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-200 px-3 py-1 rounded hover:bg-blue-50"
                                        >
                                            مدیریت
                                        </button>
                                    </td>
                                </tr>
                             );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
    
    const renderUserList = () => (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="p-4 border-b">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <UserIcon className="w-5 h-5 text-blue-600" />
                    لیست کاربران سیستم
                </h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                    <thead className="bg-slate-50 border-b">
                        <tr>
                            <th className="p-4 font-semibold text-slate-600">نام کاربر</th>
                            <th className="p-4 font-semibold text-slate-600">شناسه / شماره تماس</th>
                            <th className="p-4 font-semibold text-slate-600">نقش</th>
                            <th className="p-4 font-semibold text-slate-600">گزارش‌ها</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {users.map((user, idx) => {
                             const userReportsCount = reports.filter(r => r.userId === user.id).length;
                             return (
                                <tr key={idx} className="hover:bg-slate-50">
                                    <td className="p-4 font-bold text-slate-700">{user.fullName}</td>
                                    <td className="p-4 font-mono dir-ltr text-right">{user.phoneNumber}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.role === 'ADMIN' ? 'bg-slate-800 text-white' : 'bg-blue-100 text-blue-700'}`}>
                                            {user.role === 'ADMIN' ? 'ادمین' : 'شهروند'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-slate-600">{userReportsCount} گزارش</td>
                                </tr>
                             );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderReportManagementModal = () => {
        if (!selectedReport) return null;
        
        const issue = ISSUE_TYPES.find(i => i.key === selectedReport.issueType);
        const currentStatus = selectedReport.status;
        const assignedDept = DEPARTMENTS.find(d => d.key === selectedReport.assignedUnit);

        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                    <div className="p-4 border-b flex justify-between items-center bg-slate-50 sticky top-0">
                        <h3 className="font-bold text-lg text-slate-800">مدیریت گزارش: {selectedReport.trackingCode}</h3>
                        <button onClick={() => setSelectedReport(null)} className="text-slate-500 hover:text-red-500 text-2xl">&times;</button>
                    </div>
                    
                    <div className="p-6 space-y-6">
                        {/* Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="text-xs text-slate-500 block mb-1">نوع مشکل</label>
                                <div className="flex items-center gap-2 font-bold text-slate-700">
                                    {issue?.icon && <issue.icon className="w-5 h-5 text-blue-500" />}
                                    {issue?.label}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-slate-500 block mb-1">موقعیت</label>
                                <div className="flex items-center gap-1 text-slate-700 text-sm">
                                    <MapPinIcon className="w-4 h-4 text-slate-400" />
                                    {selectedReport.location}
                                </div>
                            </div>
                            {selectedReport.contactPhone && (
                                <div className="col-span-1 sm:col-span-2 bg-blue-50 p-3 rounded border border-blue-100">
                                    <label className="text-xs text-blue-500 block mb-1">اطلاعات تماس شهروند</label>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-bold">{selectedReport.contactName || 'ناشناس'}</span>
                                        <span className="font-mono dir-ltr">{selectedReport.contactPhone}</span>
                                        <button className="text-blue-600 border border-blue-200 px-2 py-0.5 rounded text-xs bg-white hover:bg-blue-100">
                                            تماس
                                        </button>
                                    </div>
                                </div>
                            )}
                            <div className="col-span-1 sm:col-span-2">
                                <label className="text-xs text-slate-500 block mb-1">توضیحات</label>
                                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded border">{selectedReport.description}</p>
                            </div>
                            {selectedReport.imageUrl && (
                                <div className="col-span-1 sm:col-span-2">
                                    <label className="text-xs text-slate-500 block mb-1">تصویر پیوست</label>
                                    <img src={selectedReport.imageUrl} alt="Proof" className="w-full h-48 object-cover rounded-lg border" />
                                </div>
                            )}
                        </div>

                        {/* Workflow Actions */}
                        <div className="border-t pt-6">
                            <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <BriefcaseIcon className="w-5 h-5"/>
                                تغییر وضعیت و ارجاع
                            </h4>

                            {/* Status: SUBMITTED -> Approve or Reject */}
                            {currentStatus === ReportStatusEnum.SUBMITTED && (
                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => handleStatusChange(ReportStatusEnum.INVESTIGATING)}
                                        className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                                    >
                                        تایید و شروع بررسی
                                    </button>
                                    <button 
                                        onClick={() => handleStatusChange(ReportStatusEnum.REJECTED)}
                                        className="flex-1 bg-red-100 text-red-700 py-2 rounded hover:bg-red-200 transition"
                                    >
                                        رد درخواست
                                    </button>
                                </div>
                            )}

                            {/* Status: INVESTIGATING -> Assign Unit */}
                            {currentStatus === ReportStatusEnum.INVESTIGATING && (
                                <div className="space-y-3">
                                    <p className="text-sm text-slate-600">برای ادامه، واحد مسئول را انتخاب کنید:</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {DEPARTMENTS.map(dept => (
                                            <button
                                                key={dept.key}
                                                onClick={() => handleAssignUnit(dept.key)}
                                                className="p-2 border rounded hover:bg-blue-50 text-sm text-slate-700 hover:border-blue-300 transition"
                                            >
                                                {dept.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Status: ASSIGNED -> Start Work */}
                            {currentStatus === ReportStatusEnum.ASSIGNED && (
                                <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
                                    <p className="text-sm text-yellow-800 mb-2">
                                        ارجاع شده به: <span className="font-bold">{assignedDept?.label}</span>
                                    </p>
                                    <button 
                                        onClick={() => handleStatusChange(ReportStatusEnum.IN_PROGRESS)}
                                        className="w-full bg-yellow-600 text-white py-2 rounded hover:bg-yellow-700 transition"
                                    >
                                        تایید حضور نیرو و شروع عملیات
                                    </button>
                                </div>
                            )}

                            {/* Status: IN_PROGRESS -> Complete */}
                            {currentStatus === ReportStatusEnum.IN_PROGRESS && (
                                <div className="space-y-3">
                                     <div className="bg-blue-50 p-3 rounded text-sm text-blue-800 mb-2">
                                        تیم اجرایی در حال کار است.
                                     </div>
                                    <button 
                                        onClick={() => handleStatusChange(ReportStatusEnum.COMPLETED)}
                                        className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition font-bold shadow-md shadow-green-200"
                                    >
                                        تکمیل و بستن گزارش
                                    </button>
                                </div>
                            )}

                             {/* Status: COMPLETED or CANCELLED or REJECTED */}
                             {[ReportStatusEnum.COMPLETED, ReportStatusEnum.CANCELLED, ReportStatusEnum.REJECTED].includes(currentStatus) && (
                                <div className="text-center p-4 bg-slate-50 rounded text-slate-500 text-sm">
                                    این گزارش {REPORT_STATUSES[currentStatus].label} است و عملیاتی ندارد.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="pb-20">
            {/* Header / Nav */}
            <div className="flex gap-4 mb-6 border-b pb-1 overflow-x-auto">
                <button 
                    onClick={() => setActiveTab('dashboard')}
                    className={`pb-2 px-4 font-medium whitespace-nowrap ${activeTab === 'dashboard' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
                >
                    داشبورد و آمار
                </button>
                <button 
                    onClick={() => setActiveTab('reports')}
                    className={`pb-2 px-4 font-medium whitespace-nowrap ${activeTab === 'reports' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
                >
                    مدیریت گزارش‌ها
                </button>
                <button 
                    onClick={() => setActiveTab('users')}
                    className={`pb-2 px-4 font-medium whitespace-nowrap ${activeTab === 'users' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
                >
                    مدیریت کاربران
                </button>
                <button 
                    onClick={() => setActiveTab('manual_entry')}
                    className={`pb-2 px-4 font-medium whitespace-nowrap ${activeTab === 'manual_entry' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
                >
                    ثبت گزارش دستی
                </button>
            </div>

            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'reports' && renderReportsList()}
            {activeTab === 'users' && renderUserList()}
            {activeTab === 'manual_entry' && (
                <div className="max-w-2xl mx-auto">
                    <ReportForm 
                        onSubmit={onManualSubmit} 
                        isAdminMode={true} 
                    />
                </div>
            )}
            
            {renderReportManagementModal()}
        </div>
    );
};

export default AdminDashboard;
