export type CustomerTier = "new" | "regular" | "loyal";

export interface Customer {
  id: number;
  name: string;
  phone: string;
  address?: string;
  weddingAnniversary?: string;
  birthday?: string;
  familyId?: string;
  familyRole?: string;
  tier: CustomerTier;
  totalVisits: number;
  totalSpent: number;
  lastVisitDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Photoshoot {
  id: number;
  customerId: number;
  shootDate: string;
  shootType: string;
  packageName: string;
  amount: number;
  photoCount: number;
  notes?: string;
  thumbnailUrl?: string;
  createdAt: string;
}

export interface Followup {
  id: number;
  customerId: number;
  followupDate: string;
  followupType: "anniversary" | "inactive" | "other";
  channel: "phone" | "wechat" | "visit";
  content: string;
  feedback?: string;
  hasAppointment: boolean;
  appointmentDate?: string;
  createdAt: string;
}

export interface FamilyMember {
  customerId: number;
  name: string;
  relationship: string;
  tier: CustomerTier;
  totalVisits: number;
  totalSpent: number;
}

export interface Family {
  id: string;
  familyName: string;
  members: FamilyMember[];
}

export interface StatsOverview {
  todayFollowups: number;
  monthFollowups: number;
  conversionRate: number;
  loyalCustomerCount: number;
  todayTasksTotal: number;
  todayTasksCompleted: number;
  todayCompletionRate: number;
  todayTaskConversions: number;
}

export interface TierBreakdown {
  tier: CustomerTier;
  count: number;
  percentage: number;
  totalSpent: number;
}

export interface MonthlyStats {
  month: string;
  followupCount: number;
  appointmentCount: number;
  conversionRate: number;
  repeatCustomerCount: number;
  repeatCustomerRate: number;
}

export interface PendingFollowupCustomer extends Customer {
  followupReason: "anniversary" | "inactive";
  anniversaryType?: "wedding" | "birthday" | "other";
  daysUntil?: number;
  daysInactive?: number;
}

export interface FollowupStats {
  pendingCount: number;
  totalFollowups: number;
  monthFollowups: number;
}

export type FollowupTaskStatus =
  | "pending"
  | "processing"
  | "completed"
  | "cancelled";
export type FollowupTaskType = "anniversary" | "inactive";
export type AnniversaryType = "wedding" | "birthday" | "child_birthday";
export type UrgencyLevel = 1 | 2 | 3 | 4 | 5;

export interface FollowupTask {
  id: number;
  customerId: number;
  customer?: Customer;
  taskType: FollowupTaskType;
  anniversaryType?: AnniversaryType;
  taskDate: string;
  dueDate: string;
  urgency: UrgencyLevel;
  status: FollowupTaskStatus;
  followupId?: number;
  followup?: Followup;
  daysUntil?: number;
  daysInactive?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FollowupTaskStats {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  completionRate: number;
  conversionCount: number;
  conversionRate: number;
}

export interface FollowupTaskWithCustomer extends FollowupTask {
  customer: Customer;
}
