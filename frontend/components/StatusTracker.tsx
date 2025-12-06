
import React, { useState, useEffect, useRef } from 'react';
import { type Report, ReportStatusEnum } from '../types.ts';
import { ISSUE_TYPES, REPORT_STATUSES, STATUS_FLOW } from '../constants.ts';
import { CheckIcon, SirenIcon, StarIcon, PhoneIcon, LoaderCircleIcon } from './icons.tsx';

interface StatusTrackerProps {
  report: Report;
  onNewReport: () => void;
  onCancelReport: (trackingCode: string) => void;
  onEditReport: (trackingCode: string) => void;
  onRateReport: (trackingCode: string, rating: number) => void;
}

const StatusTracker: React.FC<StatusTrackerProps> = ({ report, onNewReport, onCancelReport, onEditReport, onRateReport }) => {
  const [showSmsToast, setShowSmsToast] = useState(false);
  const prevStatusRef = useRef<ReportStatusEnum>(report.status);

  // Determine the current step index based on REAL report status
  let currentStatusIndex = STATUS_FLOW.indexOf(report.status);
  
  // Handle edge cases where status might not be in the main flow (e.g. Cancelled/Rejected)
  if (currentStatusIndex === -1) {
      if (report.status === ReportStatusEnum.CANCELLED) currentStatusIndex = 0; // Show initial state but cancelled
      if (report.status === ReportStatusEnum.REJECTED) currentStatusIndex = 0;
  }

  // Effect to handle SMS Notification when status changes externally (by Admin)
  useEffect(() => {
    if (prevStatusRef.current !== report.status) {
        if (report.receiveSms) {
            setShowSmsToast(true);
            const timer = setTimeout(() => setShowSmsToast(false), 4000);
            return () => clearTimeout(timer);
        }
        prevStatusRef.current = report.status;
    }
  }, [report.status, report.receiveSms]);
  
  const issue = ISSUE_TYPES.find(it => it.key === report.issueType);
  const IssueIcon = issue?.icon || (() => null);

  const currentStatusInfo = REPORT_STATUSES[report.status];

  // Logic for button visibility
  const isCompleted = report.status === ReportStatusEnum.COMPLETED;
  const isCancelled = report.status === ReportStatusEnum.CANCELLED;
  const isRejected = report.status === ReportStatusEnum.REJECTED;

  // Cancel is allowed only in SUBMITTED or INVESTIGATING phases
  const canCancel = !isCompleted && !isCancelled && !isRejected && (
      report.status === ReportStatusEnum.SUBMITTED || 
      report.status === ReportStatusEnum.INVESTIGATING
  );

  // Edit is allowed only in SUBMITTED phase or if CANCELLED (to resubmit)
  const canEdit = !isCompleted && !isRejected && (
      report.status === ReportStatusEnum.SUBMITTED || 
      isCancelled
  );

  let statusColorClass = "bg-blue-600";
  if (isCancelled) statusColorClass = "bg-slate-700";
  else if (isRejected) statusColorClass = "bg-red-600";
  else if (isCompleted) statusColorClass = "bg-green-600";
  else if (report.status === ReportStatusEnum.INVESTIGATING) statusColorClass = "bg-amber-600";
  else if (report.status === ReportStatusEnum.ASSIGNED || report.status === ReportStatusEnum.IN_PROGRESS) statusColorClass = "bg-indigo-600";

  // Flow display logic
  const displayFlow = isCancelled ? [ReportStatusEnum.SUBMITTED, ReportStatusEnum.CANCELLED] : STATUS_FLOW;

  return (
    <div className={`bg-white p-6 rounded-lg shadow-lg relative border-t-4 ${isCancelled ? 'border-slate-500' : (report.isUrgent ? 'border-red-500' : 'border-blue-500')}`}>
      
      {/* SMS Toast */}
      {showSmsToast && (
        <div className="absolute top-4 left-4 right-4 bg-slate-800 text-white text-xs py-3 px-4 rounded shadow-xl flex items-start gap-3 animate-fade-in z-20">
            <PhoneIcon className="w-5 h-5 text-green-400 flex-shrink-0" />
            <div>
                <p className="font-bold">پیامک سیستم:</p>
                <p>وضعیت گزارش شما به «{currentStatusInfo.label}» تغییر یافت.</p>
            </div>
        </div>
      )}

      <div className="flex justify-between items-start mb-6">
        <div>
             <h2 className="text-lg font-bold text-slate-700">پیگیری وضعیت گزارش</h2>
             <p className="text-sm text-slate-500 mt-1">کد پیگیری: <span className="font-mono text-blue-600 font-bold">{report.trackingCode}</span></p>
        </div>
        
        {report.isUrgent && !isCancelled && (
            <div className="flex flex-col items-end gap-1">
                 <div className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded text-xs font-bold border border-red-100">
                    <SirenIcon className="w-4 h-4"/>
                    اورژانسی
                </div>
            </div>
        )}
      </div>
      
      {/* Current Status Banner */}
      <div className={`${statusColorClass} text-white p-4 rounded-lg shadow-md mb-6 flex items-center justify-between transition-colors duration-500`}>
        <div>
            <p className="text-white/80 text-xs mb-1 font-medium">وضعیت فعلی درخواست</p>
            <h3 className="text-xl font-bold">{currentStatusInfo?.label}</h3>
        </div>
        <div className="bg-white/20 p-2 rounded-full">
             {isCompleted || isCancelled || isRejected ? (
                 <CheckIcon className="w-6 h-6"/> 
             ) : (
                 <LoaderCircleIcon className="w-6 h-6 animate-pulse"/>
             )}
        </div>
      </div>

      {isCancelled && (
          <div className="bg-slate-100 border-r-4 border-slate-500 p-3 rounded mb-6 text-slate-700 text-sm">
              این گزارش توسط شما لغو شده است. در صورت تمایل می‌توانید آن را ویرایش کرده و مجدداً ارسال کنید.
          </div>
      )}

      {isRejected && (
          <div className="bg-red-50 border-r-4 border-red-500 p-3 rounded mb-6 text-red-800 text-sm">
              متاسفانه گزارش شما رد شد. علت رد درخواست معمولاً خارج بودن از محدوده وظایف شهرداری یا تکراری بودن گزارش است.
          </div>
      )}

      <div className="bg-slate-50 p-4 rounded-lg mb-6 border border-slate-200 flex items-start gap-4">
        {report.imageUrl && (
            <img src={report.imageUrl} alt="Report" className="w-20 h-20 object-cover rounded-md flex-shrink-0" />
        )}
        <div>
            <div className="flex items-center gap-2 mb-1">
                <IssueIcon className="w-5 h-5 text-blue-600"/>
                <h3 className="font-bold text-slate-800">{issue?.label}</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">{report.description}</p>
        </div>
      </div>
      
      {!isRejected && (
          <div className="mb-8">
            <ol className="relative border-r border-slate-200 ms-4">
              {displayFlow.map((statusKey, index) => {
                const statusInfo = REPORT_STATUSES[statusKey];
                
                let isCompletedStep = false;
                let isCurrent = false;

                if (isCancelled) {
                    isCompletedStep = true; 
                    isCurrent = index === displayFlow.length - 1;
                } else {
                     // Strict comparison against real status index
                     isCompletedStep = index <= currentStatusIndex;
                     isCurrent = index === currentStatusIndex;
                }
                
                const isCancelledStep = statusKey === ReportStatusEnum.CANCELLED;

                return (
                  <li key={statusKey} className="mb-10 ms-6 last:mb-0">
                    <span className={`absolute flex items-center justify-center w-8 h-8 rounded-full -end-4 ring-8 ring-white transition-colors duration-500 ${isCompletedStep ? (isCancelledStep ? 'bg-slate-700 text-white' : 'bg-blue-600 text-white') : 'bg-slate-200 text-slate-500'}`}>
                      {isCompletedStep ? <CheckIcon className="w-5 h-5" /> : <div className="w-3 h-3 bg-slate-400 rounded-full"></div>}
                    </span>
                    <div className={`transition-opacity duration-500 ${isCompletedStep ? 'opacity-100' : 'opacity-40'}`}>
                        <h3 className={`font-semibold ${isCompletedStep ? (isCancelledStep ? 'text-slate-700' : 'text-slate-800') : 'text-slate-500'}`}>{statusInfo.label}</h3>
                        <p className="text-sm text-slate-500">{statusInfo.description}</p>
                        {isCurrent && !isCancelled && !isCompleted && (
                            <div className="mt-2 text-xs font-semibold text-blue-700 animate-pulse">در انتظار اقدام مسئولین...</div>
                        )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        
        {/* Buttons hidden if Completed or Rejected */}
        {!isCompleted && !isRejected && (
            <div className="flex gap-3">
                 {canEdit && (
                    <button
                        onClick={() => onEditReport(report.trackingCode)}
                        className="flex-1 py-2 px-4 border border-blue-200 text-blue-600 hover:bg-blue-50 rounded-md text-sm font-medium transition-colors"
                    >
                        {isCancelled ? 'ویرایش و ارسال مجدد' : 'ویرایش درخواست'}
                    </button>
                )}
                {canCancel && (
                    <button
                        onClick={() => onCancelReport(report.trackingCode)}
                        className="flex-1 py-2 px-4 border border-red-200 text-red-600 hover:bg-red-50 rounded-md text-sm font-medium transition-colors"
                    >
                        لغو درخواست
                    </button>
                )}
            </div>
        )}

        {/* Rating System - Only shown when completed */}
        {isCompleted && (
            <div className="bg-blue-50 p-4 rounded-lg text-center border border-blue-100 animate-fade-in mb-4">
                {!report.rating ? (
                    <>
                        <p className="text-sm font-bold text-blue-800 mb-2">از نحوه رسیدگی راضی بودید؟</p>
                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button 
                                    key={star}
                                    onClick={() => onRateReport(report.trackingCode, star)}
                                    className="text-slate-300 hover:text-yellow-400 focus:text-yellow-400 transition-colors"
                                >
                                    <StarIcon className="w-8 h-8 fill-current" />
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                     <div className="flex flex-col items-center gap-1">
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <StarIcon key={star} className={`w-5 h-5 ${star <= report.rating! ? 'text-yellow-400 fill-current' : 'text-slate-300'}`} />
                            ))}
                        </div>
                        <p className="text-sm text-yellow-700 font-medium">امتیاز شما ثبت شده است</p>
                     </div>
                )}
            </div>
        )}

        {/* Navigation Actions */}
        {isCompleted || isRejected ? (
            <div className="flex flex-col gap-3">
                 <button
                    onClick={onNewReport}
                    className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors flex items-center justify-center gap-2"
                 >
                    <span>ثبت گزارش جدید</span>
                 </button>
                 <button
                    onClick={onNewReport}
                    className="w-full bg-white text-slate-600 font-bold py-3 px-4 rounded-md border border-slate-300 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                 >
                    <span>بازگشت به خانه</span>
                 </button>
            </div>
        ) : (
            <button
              onClick={onNewReport}
              className="w-full bg-slate-600 text-white font-bold py-3 px-4 rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
            >
              بازگشت به خانه
            </button>
        )}
      </div>
    </div>
  );
};

export default StatusTracker;
