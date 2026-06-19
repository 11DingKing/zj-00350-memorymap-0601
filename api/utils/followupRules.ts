import { db } from '../db';
import { rowToCustomer } from '../db/init';
import type {
  FollowupTaskType,
  AnniversaryType,
  UrgencyLevel,
  Customer,
} from '../../shared/types';

export interface FollowupRuleConfig {
  anniversaryWarningDays: number;
  inactiveDaysThreshold: number;
  weddingAnniversaryEnabled: boolean;
  birthdayEnabled: boolean;
  childBirthdayEnabled: boolean;
}

export const DEFAULT_RULE_CONFIG: FollowupRuleConfig = {
  anniversaryWarningDays: 7,
  inactiveDaysThreshold: 90,
  weddingAnniversaryEnabled: true,
  birthdayEnabled: true,
  childBirthdayEnabled: true,
};

export interface RuleMatchResult {
  customer: Customer;
  taskType: FollowupTaskType;
  anniversaryType?: AnniversaryType;
  dueDate: string;
  urgency: UrgencyLevel;
  daysUntil?: number;
  daysInactive?: number;
}

function getDaysUntilAnniversary(
  anniversaryDate: string,
  today: Date = new Date(),
): number {
  const anniv = new Date(anniversaryDate);
  const thisYearAnniv = new Date(
    today.getFullYear(),
    anniv.getMonth(),
    anniv.getDate(),
  );

  if (thisYearAnniv < today) {
    thisYearAnniv.setFullYear(today.getFullYear() + 1);
  }

  const diffTime = thisYearAnniv.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function calculateAnniversaryUrgency(daysUntil: number): UrgencyLevel {
  if (daysUntil <= 1) return 5;
  if (daysUntil <= 3) return 4;
  if (daysUntil <= 7) return 3;
  if (daysUntil <= 14) return 2;
  return 1;
}

function calculateInactiveUrgency(daysInactive: number): UrgencyLevel {
  if (daysInactive >= 365) return 5;
  if (daysInactive >= 180) return 4;
  if (daysInactive >= 120) return 3;
  if (daysInactive >= 90) return 2;
  return 1;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function findAnniversaryMatches(
  config: FollowupRuleConfig = DEFAULT_RULE_CONFIG,
  today: Date = new Date(),
): RuleMatchResult[] {
  const results: RuleMatchResult[] = [];
  const warningDays = config.anniversaryWarningDays;

  const sql = `
    SELECT * FROM customers
    WHERE (wedding_anniversary IS NOT NULL OR birthday IS NOT NULL)
  `;

  const customers = db.prepare(sql).all().map(rowToCustomer);

  for (const customer of customers) {
    if (config.weddingAnniversaryEnabled && customer.weddingAnniversary) {
      const daysUntil = getDaysUntilAnniversary(customer.weddingAnniversary, today);
      if (daysUntil >= 0 && daysUntil <= warningDays) {
        const dueDate = new Date(today);
        dueDate.setDate(today.getDate() + Math.min(daysUntil, warningDays));
        results.push({
          customer,
          taskType: 'anniversary',
          anniversaryType: 'wedding',
          dueDate: formatDate(dueDate),
          urgency: calculateAnniversaryUrgency(daysUntil),
          daysUntil,
        });
      }
    }

    if (config.birthdayEnabled && customer.birthday) {
      const daysUntil = getDaysUntilAnniversary(customer.birthday, today);
      if (daysUntil >= 0 && daysUntil <= warningDays) {
        const dueDate = new Date(today);
        dueDate.setDate(today.getDate() + Math.min(daysUntil, warningDays));
        results.push({
          customer,
          taskType: 'anniversary',
          anniversaryType: 'birthday',
          dueDate: formatDate(dueDate),
          urgency: calculateAnniversaryUrgency(daysUntil),
          daysUntil,
        });
      }
    }
  }

  return results;
}

export function findInactiveMatches(
  config: FollowupRuleConfig = DEFAULT_RULE_CONFIG,
  today: Date = new Date(),
): RuleMatchResult[] {
  const results: RuleMatchResult[] = [];
  const threshold = config.inactiveDaysThreshold;

  const sql = `
    SELECT * FROM customers
    WHERE last_visit_date IS NOT NULL
      AND julianday(?) - julianday(last_visit_date) >= ?
    ORDER BY last_visit_date ASC
  `;

  const rows = db.prepare(sql).all(formatDate(today), threshold);
  const customers = rows.map(rowToCustomer);

  for (const customer of customers) {
    if (!customer.lastVisitDate) continue;

    const lastVisit = new Date(customer.lastVisitDate);
    const daysInactive = Math.floor(
      (today.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24),
    );

    const dueDate = new Date(today);
    dueDate.setDate(today.getDate() + 3);

    results.push({
      customer,
      taskType: 'inactive',
      dueDate: formatDate(dueDate),
      urgency: calculateInactiveUrgency(daysInactive),
      daysInactive,
    });
  }

  return results;
}

export function findAllMatches(
  config: FollowupRuleConfig = DEFAULT_RULE_CONFIG,
  today: Date = new Date(),
): RuleMatchResult[] {
  const anniversaryMatches = findAnniversaryMatches(config, today);
  const inactiveMatches = findInactiveMatches(config, today);

  return [...anniversaryMatches, ...inactiveMatches].sort((a, b) => {
    if (b.urgency !== a.urgency) {
      return b.urgency - a.urgency;
    }
    if (a.taskType === 'anniversary' && b.taskType === 'anniversary') {
      return (a.daysUntil || 0) - (b.daysUntil || 0);
    }
    if (a.taskType === 'inactive' && b.taskType === 'inactive') {
      return (b.daysInactive || 0) - (a.daysInactive || 0);
    }
    return a.taskType === 'anniversary' ? -1 : 1;
  });
}

export function generateDailyTasks(
  config: FollowupRuleConfig = DEFAULT_RULE_CONFIG,
  today: Date = new Date(),
): number {
  const taskDate = formatDate(today);
  const matches = findAllMatches(config, today);
  let createdCount = 0;

  const checkExistingStmt = db.prepare(`
    SELECT id FROM followup_tasks
    WHERE customer_id = ? AND task_type = ? AND task_date = ?
    AND COALESCE(anniversary_type, '') = COALESCE(?, '')
  `);

  const insertStmt = db.prepare(`
    INSERT INTO followup_tasks (
      customer_id, task_type, anniversary_type, task_date, due_date,
      urgency, status, days_until, days_inactive, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `);

  for (const match of matches) {
    const existing = checkExistingStmt.get(
      match.customer.id,
      match.taskType,
      taskDate,
      match.anniversaryType || null,
    );

    if (!existing) {
      insertStmt.run(
        match.customer.id,
        match.taskType,
        match.anniversaryType || null,
        taskDate,
        match.dueDate,
        match.urgency,
        match.daysUntil || null,
        match.daysInactive || null,
      );
      createdCount++;
    }
  }

  return createdCount;
}

export function getRuleConfig(): FollowupRuleConfig {
  return DEFAULT_RULE_CONFIG;
}
