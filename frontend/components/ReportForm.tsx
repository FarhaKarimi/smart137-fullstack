
import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { Report, IssueTypeKey } from '../types.ts';
import { ISSUE_TYPES } from '../constants.ts';
import { analyzeImageForIssueType } from '../services/geminiService.ts';
import { MapPinIcon, UploadCloudIcon, LoaderCircleIcon, AlertTriangleIcon, SirenIcon, PhoneIcon, InfoIcon, UserIcon } from './icons.tsx';

interface ReportFormProps {
  onSubmit: (report: Omit<Report, 'trackingCode' | 'status' | 'createdAt'>) => void;
  initialData?: Report | null;
  onCancelEdit?: () => void;
  isAdminMode?: boolean; // New prop for manual entry
}

// Internal Tooltip Component
const InfoTooltip: React.FC<{ text: string }> = ({ text }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative inline-flex items-center mx-2 z-10">
            <button 
                type="button"
                onClick={(e) => { e.preventDefault(); setIsOpen(!isOpen); }}
                className="text-slate-400 hover:text-blue-500 transition-colors focus:outline-none"
                aria-label="توضیحات بیشتر"
            >
                <InfoIcon className="w-5 h-5" />
            </button>
            {isOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
                    <div className="absolute bottom-full mb-2 w-56 sm:w-64 p-3 bg-slate-800 text-white text-xs leading-5 rounded-lg shadow-xl z-20 start-1/2 -translate-x-1/2 text-center animate-fade-in">
                        {text}
                        <div className="absolute top-full start-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                    </div>
                </>
            )}
        </div>
    );
};

const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, initialData, onCancelEdit, isAdminMode = false }) => {
  const [issueType, setIssueType] = useState<IssueTypeKey>('pothole');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<{ file: File | null; previewUrl: string } | null>(null);
  const [location, setLocation] = useState('تهران، منطقه ۶، خیابان ولیعصر');
  const [isUrgent, setIsUrgent] = useState(false);
  const [receiveSms, setReceiveSms] = useState(true);
  
  // Manual Entry Fields (Admin Only)
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Smart System Simulation States
  const [nearbyUnits, setNearbyUnits] = useState(0);
  const [isFrequentArea, setIsFrequentArea] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load initial data if editing
  useEffect(() => {
    if (initialData) {
        setIssueType(initialData.issueType);
        setDescription(initialData.description);
        setLocation(initialData.location);
        setIsUrgent(initialData.isUrgent);
        setReceiveSms(initialData.receiveSms);
        if (initialData.imageUrl) {
            setImage({ file: null, previewUrl: initialData.imageUrl });
        }
        if (initialData.contactName) setContactName(initialData.contactName);
        if (initialData.contactPhone) setContactPhone(initialData.contactPhone);
    }
  }, [initialData]);

  // Simulate smart checks when location changes
  useEffect(() => {
    // Random logic to simulate smart backend features
    const randomUnits = Math.floor(Math.random() * 5);
    setNearbyUnits(randomUnits);
    setIsFrequentArea(Math.random() > 0.7); // 30% chance of being a frequent area
  }, [location]);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit for Gemini inline data
        setError('حجم فایل نباید بیشتر از ۴ مگابایت باشد.');
        return;
      }
      setError(null);
      
      const previewUrl = URL.createObjectURL(file);
      setImage({ file, previewUrl });

      setIsAnalyzing(true);
      try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = async () => {
          const base64String = (reader.result as string).split(',')[1];
          const detectedType = await analyzeImageForIssueType(base64String, file.type);
          if (detectedType) {
            setIssueType(detectedType);
          }
          setIsAnalyzing(false);
        };
      } catch (err) {
        console.error("File processing error:", err);
        setError("خطا در پردازش تصویر.");
        setIsAnalyzing(false);
      }
    }
  }, []);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
        setError('لطفاً توضیحات مشکل را وارد کنید.');
        return;
    }
    if (isAdminMode && (!contactName || !contactPhone)) {
        setError('لطفاً اطلاعات تماس شهروند را وارد کنید.');
        return;
    }

    setError(null);
    setIsSubmitting(true);
    
    setTimeout(() => { // Simulate network delay
        onSubmit({
            issueType,
            description,
            imageUrl: image?.previewUrl,
            location,
            isUrgent,
            receiveSms,
            // Preserve existing fields if editing
            rating: initialData?.rating,
            feedback: initialData?.feedback,
            contactName: isAdminMode ? contactName : undefined,
            contactPhone: isAdminMode ? contactPhone : undefined,
        });
        setIsSubmitting(false);
    }, 1500);
  };
  
  return (
    <div className={`bg-white p-6 rounded-lg shadow-lg border-t-4 ${isUrgent ? 'border-red-500' : (isAdminMode ? 'border-slate-600' : 'border-blue-500')}`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-slate-700">
            {initialData ? 'ویرایش گزارش' : (isAdminMode ? 'ثبت گزارش دریافتی (دستی)' : 'ثبت گزارش جدید')}
        </h2>
        {isUrgent && <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full animate-pulse">وضعیت بحرانی</span>}
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Admin Only: Contact Info */}
        {isAdminMode && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-4">
                <h3 className="text-sm font-bold text-slate-700 mb-3 border-b pb-2">اطلاعات شهروند (تماس گیرنده)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">نام شهروند</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={contactName} 
                                onChange={e => setContactName(e.target.value)} 
                                className="w-full p-2 ps-8 border rounded text-sm"
                                placeholder="نام تماس گیرنده"
                            />
                            <UserIcon className="absolute top-1/2 right-2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">شماره تماس</label>
                        <div className="relative">
                            <input 
                                type="tel" 
                                value={contactPhone} 
                                onChange={e => setContactPhone(e.target.value)} 
                                className="w-full p-2 ps-8 border rounded text-sm dir-ltr"
                                placeholder="09..."
                            />
                            <PhoneIcon className="absolute top-1/2 right-2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        </div>
                    </div>
                </div>
            </div>
        )}

        <div>
          <label htmlFor="issueType" className="block text-sm font-medium text-slate-600 mb-1">نوع مشکل</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ISSUE_TYPES.map((type) => (
                <button
                    type="button"
                    key={type.key}
                    onClick={() => setIssueType(type.key)}
                    className={`flex flex-col items-center justify-center p-3 text-center rounded-lg border-2 transition-all duration-200 ${issueType === type.key ? 'bg-blue-100 border-blue-500 text-blue-700 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-blue-300'}`}
                >
                    <type.icon className="w-7 h-7 mb-1.5"/>
                    <span className="text-xs font-semibold">{type.label}</span>
                </button>
            ))}
          </div>
        </div>

        <div>
            <label htmlFor="image" className="block text-sm font-medium text-slate-600 mb-1">عکس یا ویدیو {isAdminMode && '(اختیاری)'}</label>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" ref={fileInputRef}/>
            <div 
                onClick={triggerFileInput}
                className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors"
            >
                {image?.previewUrl ? (
                    <img src={image.previewUrl} alt="پیش‌نمایش" className="object-cover w-full h-full rounded-lg" />
                ) : (
                    <div className="text-center text-slate-500">
                        <UploadCloudIcon className="w-10 h-10 mx-auto mb-2" />
                        <p className="font-semibold">برای آپلود کلیک کنید</p>
                        <p className="text-xs">PNG, JPG (حداکثر ۴ مگابایت)</p>
                    </div>
                )}
                 {isAnalyzing && (
                    <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center rounded-lg">
                        <LoaderCircleIcon className="w-8 h-8 animate-spin text-blue-600"/>
                        <p className="mt-2 text-sm font-medium text-blue-700">در حال تحلیل تصویر...</p>
                    </div>
                )}
            </div>
        </div>
        
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-600 mb-1">توضیحات</label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="جزئیات مشکل را اینجا بنویسید (مثلاً: یک چاله بزرگ جلوی پلاک ۵۴)"
          ></textarea>
        </div>

        <div>
            <label htmlFor="location" className="block text-sm font-medium text-slate-600 mb-1">موقعیت مکانی</label>
            <div className="relative">
                <input
                    id="location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full p-2 ps-10 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />
                <MapPinIcon className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 text-slate-400"/>
            </div>
            
            {/* Smart System Info Badges */}
            <div className="flex flex-wrap gap-2 mt-2">
                 {nearbyUnits > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        {nearbyUnits} واحد اجرایی نزدیک این محل
                    </span>
                 )}
                 {isFrequentArea && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-amber-100 text-amber-800">
                        <AlertTriangleIcon className="w-3 h-3" />
                        گزارش‌های پرتکرار در این منطقه
                    </span>
                 )}
            </div>
        </div>
        
        {/* Advanced Options */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-3">
             <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="isUrgent"
                    checked={isUrgent}
                    onChange={(e) => setIsUrgent(e.target.checked)}
                    className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <label htmlFor="isUrgent" className="flex items-center gap-1 text-sm font-bold text-slate-700 cursor-pointer select-none">
                    <SirenIcon className={`w-5 h-5 ${isUrgent ? 'text-red-500' : 'text-slate-400'}`} />
                    گزارش خطرناک (اورژانسی)
                </label>
                <InfoTooltip text="این گزینه برای مواردی است که خطر جانی فوری دارد یا باعث خسارت شدید می‌شود. مثال: چاله‌های بسیار عمیق، سقوط درخت روی کابل برق، یا نشست زمین." />
             </div>
             
             <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="receiveSms"
                    checked={receiveSms}
                    onChange={(e) => setReceiveSms(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="receiveSms" className="flex items-center gap-1 text-sm text-slate-700 cursor-pointer select-none">
                    <PhoneIcon className="w-4 h-4 text-slate-400" />
                    ارسال پیامک روند رسیدگی
                </label>
                <InfoTooltip text="با فعال‌سازی این گزینه، در تمام مراحل (ثبت، ارجاع به پیمانکار، و تکمیل کار) یک پیامک اطلاع‌رسانی به شماره موبایل شما ارسال خواهد شد." />
             </div>
        </div>

        {error && (
            <div className="bg-red-50 border-r-4 border-red-400 p-4 flex items-center">
                <AlertTriangleIcon className="w-5 h-5 text-red-600 me-3" />
                <p className="text-sm text-red-700">{error}</p>
            </div>
        )}
        
        <div className="flex gap-3">
            <button
            type="submit"
            disabled={isSubmitting || isAnalyzing}
            className={`flex-1 flex items-center justify-center font-bold py-3 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors ${isAdminMode ? 'bg-slate-800 hover:bg-slate-900 focus:ring-slate-500 text-white' : (isUrgent ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white' : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 text-white')}`}
            >
            {isSubmitting ? (
                <>
                    <LoaderCircleIcon className="animate-spin -ms-1 me-3 h-5 w-5 text-white" />
                    <span>{initialData ? 'در حال ویرایش...' : 'در حال ارسال...'}</span>
                </>
            ) : (
                initialData ? 'ثبت تغییرات' : (isUrgent ? 'ثبت گزارش اورژانسی' : (isAdminMode ? 'ثبت گزارش در سیستم' : 'ارسال گزارش'))
            )}
            </button>
            
            {initialData && onCancelEdit && (
                <button 
                    type="button"
                    onClick={onCancelEdit}
                    className="px-4 py-3 bg-slate-200 text-slate-700 font-bold rounded-md hover:bg-slate-300 transition-colors"
                >
                    انصراف
                </button>
            )}
        </div>
      </form>
    </div>
  );
};

export default ReportForm;
