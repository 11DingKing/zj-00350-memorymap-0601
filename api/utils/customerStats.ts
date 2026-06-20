import { db } from "../db";
import { calculateCustomerTier } from "../../shared/customerTier";

export function recalculateCustomerStats(customerId: number): void {
  const stats = db
    .prepare(
      `
    SELECT COUNT(*) as visits, COALESCE(SUM(amount), 0) as spent, MAX(shoot_date) as last_visit
    FROM photoshoots 
    WHERE customer_id = ?
  `,
    )
    .get(customerId) as {
    visits: number;
    spent: number;
    last_visit: string | null;
  };

  const tier = calculateCustomerTier(stats.visits, stats.spent);

  db.prepare(
    `
    UPDATE customers 
    SET total_visits = ?, total_spent = ?, last_visit_date = ?, tier = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `,
  ).run(stats.visits, stats.spent, stats.last_visit, tier, customerId);
}

export function getCustomerStats(customerId: number): {
  totalVisits: number;
  totalSpent: number;
  lastVisitDate?: string;
  tier: string;
} {
  const row = db
    .prepare(
      `
    SELECT total_visits, total_spent, last_visit_date, tier 
    FROM customers 
    WHERE id = ?
  `,
    )
    .get(customerId) as {
    total_visits: number;
    total_spent: number;
    last_visit_date: string | null;
    tier: string;
  };

  return {
    totalVisits: row.total_visits,
    totalSpent: row.total_spent,
    lastVisitDate: row.last_visit_date || undefined,
    tier: row.tier,
  };
}
