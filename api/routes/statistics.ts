import { Router, Request, Response } from "express";
import { db } from "../db";

const router = Router();

router.get("/overview", (req: Request, res: Response) => {
  const today = new Date().toISOString().split("T")[0];
  const monthStart = today.substring(0, 7) + "-01";

  const loyalCount = db
    .prepare("SELECT COUNT(*) as count FROM customers WHERE tier = 'loyal'")
    .get() as { count: number };

  const monthFollowups = db
    .prepare(
      `
    SELECT COUNT(*) as count, COALESCE(SUM(has_appointment), 0) as appointments
    FROM followups 
    WHERE followup_date >= ?
  `,
    )
    .get(monthStart) as { count: number; appointments: number };

  const todayAnniversaries = db
    .prepare(
      `
    SELECT COUNT(*) as count
    FROM customers
    WHERE (wedding_anniversary IS NOT NULL 
            AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', wedding_anniversary) - strftime('%m', 'now')) || ' months', 
                  '+' || (strftime('%d', wedding_anniversary) - strftime('%d', 'now')) || ' days')) 
                  - julianday('now') BETWEEN 0 AND 7)
      OR (birthday IS NOT NULL 
            AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', birthday) - strftime('%m', 'now')) || ' months', 
                  '+' || (strftime('%d', birthday) - strftime('%d', 'now')) || ' days')) 
                  - julianday('now') BETWEEN 0 AND 7)
  `,
    )
    .get() as { count: number };

  const todayTaskStats = db
    .prepare(
      `
    SELECT
      COUNT(*) as total_tasks,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_tasks,
      COALESCE(SUM(f.has_appointment), 0) as task_conversions
    FROM followup_tasks ft
    LEFT JOIN followups f ON ft.followup_id = f.id
    WHERE ft.task_date = ?
  `,
    )
    .get(today) as {
    total_tasks: number;
    completed_tasks: number;
    task_conversions: number;
  };

  const conversionRate =
    monthFollowups.count > 0
      ? Math.round((monthFollowups.appointments / monthFollowups.count) * 100)
      : 0;

  const todayCompletionRate =
    todayTaskStats.total_tasks > 0
      ? Math.round(
          (todayTaskStats.completed_tasks / todayTaskStats.total_tasks) * 100,
        )
      : 0;

  res.json({
    todayFollowups: todayAnniversaries.count,
    monthFollowups: monthFollowups.count,
    conversionRate: conversionRate,
    loyalCustomerCount: loyalCount.count,
    todayTasksTotal: todayTaskStats.total_tasks || 0,
    todayTasksCompleted: todayTaskStats.completed_tasks || 0,
    todayCompletionRate,
    todayTaskConversions: todayTaskStats.task_conversions || 0,
  });
});

router.get("/tier-breakdown", (req: Request, res: Response) => {
  const tiers = ["loyal", "regular", "new"];
  const totalRow = db
    .prepare(
      "SELECT COUNT(*) as total, COALESCE(SUM(total_spent), 0) as total_spent FROM customers",
    )
    .get() as { total: number; total_spent: number };

  const result = tiers.map((tier) => {
    const row = db
      .prepare(
        `
      SELECT COUNT(*) as count, COALESCE(SUM(total_spent), 0) as total_spent 
      FROM customers 
      WHERE tier = ?
    `,
      )
      .get(tier) as { count: number; total_spent: number };

    return {
      tier,
      count: row.count,
      percentage:
        totalRow.total > 0 ? Math.round((row.count / totalRow.total) * 100) : 0,
      totalSpent: row.total_spent,
    };
  });

  res.json(result);
});

router.get("/monthly", (req: Request, res: Response) => {
  const months: string[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toISOString().substring(0, 7));
  }

  const result = months.map((month) => {
    const monthStart = month + "-01";
    const nextMonth = new Date(
      parseInt(month.split("-")[0]),
      parseInt(month.split("-")[1]),
      1,
    )
      .toISOString()
      .substring(0, 10);

    const followupStats = db
      .prepare(
        `
      SELECT 
        COUNT(*) as followup_count,
        COALESCE(SUM(has_appointment), 0) as appointment_count
      FROM followups
      WHERE followup_date >= ? AND followup_date < ?
    `,
      )
      .get(monthStart, nextMonth) as {
      followup_count: number;
      appointment_count: number;
    };

    const repeatCustomerCount = db
      .prepare(
        `
      SELECT COUNT(DISTINCT customer_id) as count
      FROM photoshoots
      WHERE shoot_date >= ? AND shoot_date < ?
      AND customer_id IN (
        SELECT customer_id 
        FROM photoshoots 
        WHERE shoot_date < ?
        GROUP BY customer_id
        HAVING COUNT(*) >= 1
      )
    `,
      )
      .get(monthStart, nextMonth, monthStart) as { count: number };

    const totalCustomerCount = db
      .prepare(
        `
      SELECT COUNT(DISTINCT customer_id) as count
      FROM photoshoots
      WHERE shoot_date >= ? AND shoot_date < ?
    `,
      )
      .get(monthStart, nextMonth) as { count: number };

    const conversionRate =
      followupStats.followup_count > 0
        ? Math.round(
            (followupStats.appointment_count / followupStats.followup_count) *
              100,
          )
        : 0;

    const repeatCustomerRate =
      totalCustomerCount.count > 0
        ? Math.round(
            (repeatCustomerCount.count / totalCustomerCount.count) * 100,
          )
        : 0;

    return {
      month,
      followupCount: followupStats.followup_count,
      appointmentCount: followupStats.appointment_count,
      conversionRate,
      repeatCustomerCount: repeatCustomerCount.count,
      repeatCustomerRate,
    };
  });

  res.json(result);
});

export default router;
