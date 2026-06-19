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
