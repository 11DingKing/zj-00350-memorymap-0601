import {
  calculateCustomerTier,
  getTierLabel,
  getTierColor,
  getTierConfig,
  getTierBgClass,
  getTierBorderClass,
  calculateCustomerStats,
  TIER_CONFIGS,
  TIER_ORDER,
} from "../../shared/customerTier";
import type { CustomerTier } from "../../shared/types";
import type {
  TierConfig,
  TierThreshold,
  CustomerStats,
} from "../../shared/customerTier";

export {
  calculateCustomerTier,
  getTierLabel,
  getTierColor,
  getTierConfig,
  getTierBgClass,
  getTierBorderClass,
  calculateCustomerStats,
  TIER_CONFIGS,
  TIER_ORDER,
};
export type { CustomerTier, TierConfig, TierThreshold, CustomerStats };
