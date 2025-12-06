
import React from 'react';
import { type Report, ReportStatusEnum } from '../types.ts';
import { ISSUE_TYPES, REPORT_STATUSES } from '../constants.ts';
import { MapPinIcon, SirenIcon } from './icons.tsx';

interface MyReportsProps {
    reports: Report[];
    onSelectReport: (report: Report) => void;
    onNewReport: () => void;
}

const MyReports: React.FC<MyReportsProps> = ({ reports, onSelectReport, onNewReport }) => {
    
    if (reports.length === 0) {
        return (
            <div className="text-center py-10 bg-white rounded-lg shadow-md">
                <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPinIcon className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-2">هنوز گزارشی ثبت نکرده‌اید</h3>
                <p className="text-slate-500 mb-6">برای ثبت مشکلات شهری، دکمه زیر را بزنید.</p>
                <button
                    onClick={onNewReport}
                    className="bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-700 transition-colors"
                >
                    ثبت گزارش جدید
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-bold text-slate-800">گزارش‌های من</h2>
                <button onClick={onNewReport} className="text-sm text-blue-600 font-medium hover:underline">
                    + ثبت جدید
                </button>
            </div>
            
            <div className="grid gap-4">
                {reports.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map((report) => {
                    const issue = ISSUE_TYPES.find(it => it.key === report.issueType);
                    const statusInfo = REPORT_STATUSES[report.status];
                    const IssueIcon = issue?.icon || (() => null);

                    return (
                        <div 
                            key={report.trackingCode} 
                            onClick={() => onSelectReport(report)}
                            className={`bg-white p-4 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden ${report.isUrgent ? 'border-r-4 border-r-red-500' : ''}`}
                        >
                            <div className="flex gap-4">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${report.isUrgent ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                    <IssueIcon className="w-6 h-6" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-bold text-slate-800 truncate">{issue?.label}</h3>
                                        <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                                            report.status === ReportStatusEnum.COMPLETED ? 'bg-green-100 text-green-700' : 
                                            report.status === ReportStatusEnum.CANCELLED ? 'bg-slate-100 text-slate-600' :
                                            report.isUrgent ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {statusInfo.label}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 truncate mt-1">{report.description}</p>
                                    <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
                                        <span>{report.createdAt.toLocaleDateString('fa-IR')}</span>
                                        <span className="font-mono">{report.trackingCode}</span>
                                    </div>
                                </div>
                            </div>
                            {report.isUrgent && (
                                <div className="absolute top-0 left-0 p-1">
                                    <SirenIcon className="w-3 h-3 text-red-500" />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MyReports;
