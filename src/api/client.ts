import axios from "axios";
import type {
  Customer,
  Photoshoot,
  Followup,
  Family,
  StatsOverview,
  TierBreakdown,
  MonthlyStats,
  PendingFollowupCustomer,
  FollowupStats,
  FollowupTask,
  FollowupTaskWithCustomer,
  FollowupTaskStats,
  FollowupTaskStatus,
  FollowupTaskType,
} from "../../shared/types";

const API_BASE = "/api";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

export const customerApi = {
  getList: (params?: {
    tier?: string;
    keyword?: string;
    inactiveDays?: number;
    minSpent?: number;
    maxSpent?: number;
  }) => api.get<Customer[]>("/customers", { params }).then((res) => res.data),

  getDetail: (id: number) =>
    api.get<Customer>(`/customers/${id}`).then((res) => res.data),

  getPhotoshoots: (id: number) =>
    api
      .get<Photoshoot[]>(`/customers/${id}/photoshoots`)
      .then((res) => res.data),

  getFamily: (id: number) =>
    api.get<Family>(`/customers/${id}/family`).then((res) => res.data),

  create: (
    data: Omit<
      Customer,
      "id" | "tier" | "totalVisits" | "totalSpent" | "createdAt" | "updatedAt"
    >,
  ) => api.post<Customer>("/customers", data).then((res) => res.data),

  update: (id: number, data: Partial<Customer>) =>
    api.put<Customer>(`/customers/${id}`, data).then((res) => res.data),
};

export const photoshootApi = {
  create: (data: Omit<Photoshoot, "id" | "createdAt">) =>
    api.post<Photoshoot>("/photoshoots", data).then((res) => res.data),

  getDetail: (id: number) =>
    api.get<Photoshoot>(`/photoshoots/${id}`).then((res) => res.data),
};

export const followupApi = {
  getStats: (params?: { anniversaryDays?: number; inactiveDays?: number }) =>
    api
      .get<FollowupStats>("/followups/stats", { params })
      .then((res) => res.data),

  getPending: (params?: { anniversaryDays?: number; inactiveDays?: number }) =>
    api
      .get<PendingFollowupCustomer[]>("/followups/pending", { params })
      .then((res) => res.data),

  getList: (params?: { customerId?: number }) =>
    api.get<Followup[]>("/followups", { params }).then((res) => res.data),

  create: (data: Omit<Followup, "id" | "createdAt">) =>
    api.post<Followup>("/followups", data).then((res) => res.data),

  getDetail: (id: number) =>
    api.get<Followup>(`/followups/${id}`).then((res) => res.data),
};

export const followupTaskApi = {
  getList: (params?: {
    status?: FollowupTaskStatus;
    taskType?: FollowupTaskType;
    date?: string;
    startDate?: string;
    endDate?: string;
    customerId?: number;
    urgency?: number;
    sortBy?: string;
    sortOrder?: string;
  }) =>
    api
      .get<FollowupTaskWithCustomer[]>("/followup-tasks", { params })
      .then((res) => res.data),

  getToday: () =>
    api
      .get<FollowupTaskWithCustomer[]>("/followup-tasks/today")
      .then((res) => res.data),

  getStats: (params?: { date?: string }) =>
    api
      .get<FollowupTaskStats>("/followup-tasks/stats", { params })
      .then((res) => res.data),

  generate: (data?: { date?: string }) =>
    api
      .post<{
        success: boolean;
        message: string;
        count: number;
        date: string;
      }>("/followup-tasks/generate", data)
      .then((res) => res.data),

  getDetail: (id: number) =>
    api
      .get<FollowupTaskWithCustomer>(`/followup-tasks/${id}`)
      .then((res) => res.data),

  updateStatus: (id: number, status: FollowupTaskStatus) =>
    api
      .put<FollowupTask>(`/followup-tasks/${id}/status`, { status })
      .then((res) => res.data),

  complete: (
    id: number,
    data: {
      channel: "phone" | "wechat" | "visit";
      content: string;
      feedback?: string;
      hasAppointment: boolean;
      appointmentDate?: string;
    },
  ) =>
    api
      .post<FollowupTaskWithCustomer>(`/followup-tasks/${id}/complete`, data)
      .then((res) => res.data),

  delete: (id: number) =>
    api
      .delete<{ success: boolean; message: string }>(`/followup-tasks/${id}`)
      .then((res) => res.data),

  getRulesConfig: () =>
    api
      .get<{
        anniversaryWarningDays: number;
        inactiveDaysThreshold: number;
        weddingAnniversaryEnabled: boolean;
        birthdayEnabled: boolean;
        childBirthdayEnabled: boolean;
      }>("/followup-tasks/rules/config")
      .then((res) => res.data),
};

export const statisticsApi = {
  getOverview: () =>
    api.get<StatsOverview>("/statistics/overview").then((res) => res.data),
  getTierBreakdown: () =>
    api
      .get<TierBreakdown[]>("/statistics/tier-breakdown")
      .then((res) => res.data),
  getMonthly: () =>
    api.get<MonthlyStats[]>("/statistics/monthly").then((res) => res.data),
};
