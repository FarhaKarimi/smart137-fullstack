
// Fix: Import React to use React.ComponentType
import type * as React from 'react';

export type IssueTypeKey = 'pothole' | 'sidewalk' | 'lighting' | 'waste' | 'green_space' | 'debris' | 'other';

export interface IssueType {
  key: IssueTypeKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export enum ReportStatusEnum {
  SUBMITTED = 'SUBMITTED',
  INVESTIGATING = 'INVESTIGATING',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export interface ReportStatus {
    key: ReportStatusEnum;
    label: string;
    description: string;
}

export type Role = 'CITIZEN' | 'ADMIN';

export type DepartmentKey = 'civil' | 'urban_services' | 'green_space' | 'transport' | 'other';
export interface Department { key: DepartmentKey; label: string; }

export interface User {
    id: string; // Phone number for citizens, 'admin' for admin
    phoneNumber: string;
    fullName: string;
    role: Role;
    password?: string; // Added password field
}

export interface Report {
  trackingCode: string;
  userId: string; // Link report to a user
  
  // Contact info (might be different from userId if entered by admin)
  contactName?: string;
  contactPhone?: string;

  issueType: IssueTypeKey;
  description: string;
  imageUrl?: string;
  location: string;
  status: ReportStatusEnum;
  createdAt: Date;
  
  // Admin / Workflow fields
  assignedUnit?: DepartmentKey;
  adminNotes?: string;

  // New Features
  isUrgent: boolean;
  receiveSms: boolean;
  rating?: number;
  feedback?: string;
}
