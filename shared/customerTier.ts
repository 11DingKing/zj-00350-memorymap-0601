import type { CustomerTier } from "./types";

export interface TierThreshold {
  minVisits: number;
  minSpent: number;
}

export interface TierConfig {
  tier: CustomerTier;
  label: string;
  color: string;
  bgClass: string;
  borderClass: string;
  threshold: TierThreshold;
}

export const TIER_CONFIGS: TierConfig[] = [
  {
    tier: "loyal",
    label: "铁杆",
    color: "#8B2635",
    bgClass: "bg-[#8B2635] text-white",
    borderClass: "border-l-[#8B2635]",
    threshold: { minVisits: 5, minSpent: 20000 },
  },
  {
    tier: "regular",
    label: "熟客",
    color: "#C17817",
    bgClass: "bg-[#C17817] text-white",
    borderClass: "border-l-[#C17817]",
    threshold: { minVisits: 2, minSpent: 5000 },
  },
  {
    tier: "new",
    label: "新客",
    color: "#2F4F4F",
    bgClass: "bg-[#2F4F4F] text-white",
    borderClass: "border-l-[#2F4F4F]",
    threshold: { minVisits: 0, minSpent: 0 },
  },
];

export const TIER_ORDER: CustomerTier[] = ["loyal", "regular", "new"];

export function getTierConfig(tier: CustomerTier): TierConfig {
  const config = TIER_CONFIGS.find((c) => c.tier === tier);
  if (!config) {
    return TIER_CONFIGS[TIER_CONFIGS.length - 1];
  }
  return config;
}

export function calculateCustomerTier(
  visits: number,
  spent: number,
): CustomerTier {
  for (const config of TIER_CONFIGS) {
    if (
      visits >= config.threshold.minVisits ||
      spent >= config.threshold.minSpent
    ) {
      return config.tier;
    }
  }
  return "new";
}

export function getTierLabel(tier: CustomerTier): string {
  return getTierConfig(tier).label;
}

export function getTierColor(tier: CustomerTier): string {
  return getTierConfig(tier).color;
}

export function getTierBgClass(tier: CustomerTier): string {
  return getTierConfig(tier).bgClass;
}

export function getTierBorderClass(tier: CustomerTier): string {
  return getTierConfig(tier).borderClass;
}

export interface CustomerStats {
  totalVisits: number;
  totalSpent: number;
  lastVisitDate?: string;
  tier: CustomerTier;
}

export function calculateCustomerStats(
  visits: number,
  spent: number,
  lastVisitDate?: string,
): CustomerStats {
  return {
    totalVisits: visits,
    totalSpent: spent,
    lastVisitDate,
    tier: calculateCustomerTier(visits, spent),
  };
}
