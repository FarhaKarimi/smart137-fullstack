
import React from 'react';
import { CheckCircle2Icon, CopyIcon, SendIcon } from './icons.tsx';

interface ConfirmationProps {
  trackingCode: string;
  onTrack: () => void;
  onNewReport: () => void;
}

const Confirmation: React.FC<ConfirmationProps> = ({ trackingCode, onTrack, onNewReport }) => {
    const [copied, setCopied] = React.useState(false);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(trackingCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

  return (
    <div className="bg-white p-8 rounded-lg shadow-lg text-center animate-fade-in">
      <CheckCircle2Icon className="w-16 h-16 text-green-500 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-slate-800 mb-2">گزارش شما با موفقیت ثبت شد!</h2>
      <p className="text-slate-500 mb-6">می‌توانید با استفاده از کد پیگیری زیر، وضعیت گزارش خود را دنبال کنید.</p>
      
      <div className="bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg p-4 mb-6">
        <p className="text-sm text-slate-600 mb-1">کد پیگیری شما:</p>
        <div className="flex items-center justify-center gap-2">
            <span className="text-2xl font-bold tracking-widest text-blue-700">{trackingCode}</span>
             <button onClick={copyToClipboard} className="p-2 rounded-md hover:bg-slate-200 transition-colors">
                <CopyIcon className={`w-5 h-5 ${copied ? 'text-green-500' : 'text-slate-500'}`}/>
             </button>
        </div>
         {copied && <p className="text-xs text-green-600 mt-2">کپی شد!</p>}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onTrack}
          className="w-full flex-1 bg-blue-600 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          پیگیری وضعیت گزارش
        </button>
        <button
          onClick={onNewReport}
          className="w-full flex-1 bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-md hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 transition-colors"
        >
          ثبت گزارش جدید
        </button>
      </div>
    </div>
  );
};

export default Confirmation;