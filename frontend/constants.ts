
import type { IssueType, ReportStatus, Department } from './types.ts';
import { ReportStatusEnum } from './types.ts';
import { RoadIcon, FootprintsIcon, LightbulbIcon, TrashIcon, LeafIcon, BuildingIcon, HelpCircleIcon } from './components/icons.tsx';

export const ISSUE_TYPES: IssueType[] = [
  { key: 'pothole', label: 'چاله در آسفالت', icon: RoadIcon },
  { key: 'sidewalk', label: 'خرابی پیاده‌رو', icon: FootprintsIcon },
  { key: 'lighting', label: 'مشکل روشنایی', icon: LightbulbIcon },
  { key: 'waste', label: 'انباشت زباله', icon: TrashIcon },
  { key: 'green_space', label: 'مشکل فضای سبز', icon: LeafIcon },
  { key: 'debris', label: 'نخاله ساختمانی', icon: BuildingIcon },
  { key: 'other', label: 'سایر موارد', icon: HelpCircleIcon },
];

export const DEPARTMENTS: Department[] = [
    { key: 'civil', label: 'معاونت فنی و عمران' },
    { key: 'urban_services', label: 'خدمات شهری' },
    { key: 'green_space', label: 'فضای سبز' },
    { key: 'transport', label: 'حمل و نقل و ترافیک' },
    { key: 'other', label: 'سایر واحدها' },
];

export const REPORT_STATUSES: Record<ReportStatusEnum, ReportStatus> = {
  [ReportStatusEnum.SUBMITTED]: { key: ReportStatusEnum.SUBMITTED, label: 'ثبت شد', description: 'گزارش شما با موفقیت ثبت و برای مرکز ارسال شد.' },
  [ReportStatusEnum.INVESTIGATING]: { key: ReportStatusEnum.INVESTIGATING, label: 'در حال بررسی', description: 'اپراتور مرکز ۱۳۷ در حال بررسی و صحت‌سنجی گزارش شماست.' },
  [ReportStatusEnum.ASSIGNED]: { key: ReportStatusEnum.ASSIGNED, label: 'ارجاع به واحد مسئول', description: 'گزارش به واحد اجرایی مربوطه (مثلاً عمران یا خدمات شهری) ارجاع داده شد.' },
  [ReportStatusEnum.IN_PROGRESS]: { key: ReportStatusEnum.IN_PROGRESS, label: 'در حال انجام', description: 'پیمانکار یا تیم اجرایی در محل حاضر شده و در حال رفع مشکل هستند.' },
  [ReportStatusEnum.COMPLETED]: { key: ReportStatusEnum.COMPLETED, label: 'تکمیل شد', description: 'مشکل گزارش‌شده به‌طور کامل رفع گردید. از همکاری شما سپاسگزاریم.' },
  [ReportStatusEnum.REJECTED]: { key: ReportStatusEnum.REJECTED, label: 'رد شد', description: 'پس از بررسی، مشخص شد که گزارش خارج از محدوده وظایف شهرداری است.' },
  [ReportStatusEnum.CANCELLED]: { key: ReportStatusEnum.CANCELLED, label: 'لغو شده', description: 'این گزارش توسط شهروند لغو گردید.' },
};

export const STATUS_FLOW: ReportStatusEnum[] = [
    ReportStatusEnum.SUBMITTED,
    ReportStatusEnum.INVESTIGATING,
    ReportStatusEnum.ASSIGNED,
    ReportStatusEnum.IN_PROGRESS,
    ReportStatusEnum.COMPLETED,
];
