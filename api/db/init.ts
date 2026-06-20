import { db } from './index';

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS families (
      id TEXT PRIMARY KEY,
      family_name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT,
      wedding_anniversary TEXT,
      birthday TEXT,
      family_id TEXT,
      family_role TEXT,
      tier TEXT NOT NULL DEFAULT 'new',
      total_visits INTEGER NOT NULL DEFAULT 0,
      total_spent REAL NOT NULL DEFAULT 0,
      last_visit_date TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (family_id) REFERENCES families(id)
    );

    CREATE TABLE IF NOT EXISTS photoshoots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      shoot_date TEXT NOT NULL,
      shoot_type TEXT NOT NULL,
      package_name TEXT NOT NULL,
      amount REAL NOT NULL,
      photo_count INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      thumbnail_url TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS followups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      followup_date TEXT NOT NULL,
      followup_type TEXT NOT NULL,
      channel TEXT NOT NULL,
      content TEXT NOT NULL,
      feedback TEXT,
      has_appointment INTEGER NOT NULL DEFAULT 0,
      appointment_date TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_customers_tier ON customers(tier);
    CREATE INDEX IF NOT EXISTS idx_customers_family ON customers(family_id);
    CREATE INDEX IF NOT EXISTS idx_customers_last_visit ON customers(last_visit_date);
    CREATE INDEX IF NOT EXISTS idx_photoshoots_customer ON photoshoots(customer_id);
    CREATE INDEX IF NOT EXISTS idx_photoshoots_date ON photoshoots(shoot_date);
    CREATE INDEX IF NOT EXISTS idx_followups_customer ON followups(customer_id);
    CREATE INDEX IF NOT EXISTS idx_followups_date ON followups(followup_date);

    CREATE TABLE IF NOT EXISTS followup_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      task_type TEXT NOT NULL,
      anniversary_type TEXT,
      task_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      urgency INTEGER NOT NULL DEFAULT 3,
      status TEXT NOT NULL DEFAULT 'pending',
      followup_id INTEGER,
      days_until INTEGER,
      days_inactive INTEGER,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (followup_id) REFERENCES followups(id)
    );

    CREATE INDEX IF NOT EXISTS idx_followup_tasks_customer ON followup_tasks(customer_id);
    CREATE INDEX IF NOT EXISTS idx_followup_tasks_date ON followup_tasks(task_date);
    CREATE INDEX IF NOT EXISTS idx_followup_tasks_status ON followup_tasks(status);
    CREATE INDEX IF NOT EXISTS idx_followup_tasks_urgency ON followup_tasks(urgency);
  `);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DbRow = Record<string, any>;

export function rowToCustomer(row: DbRow) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    address: row.address,
    weddingAnniversary: row.wedding_anniversary,
    birthday: row.birthday,
    familyId: row.family_id,
    familyRole: row.family_role,
    tier: row.tier,
    totalVisits: row.total_visits,
    totalSpent: row.total_spent,
    lastVisitDate: row.last_visit_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function rowToPhotoshoot(row: DbRow) {
  return {
    id: row.id,
    customerId: row.customer_id,
    shootDate: row.shoot_date,
    shootType: row.shoot_type,
    packageName: row.package_name,
    amount: row.amount,
    photoCount: row.photo_count,
    notes: row.notes,
    thumbnailUrl: row.thumbnail_url,
    createdAt: row.created_at,
  };
}

export function rowToFollowup(row: DbRow) {
  return {
    id: row.id,
    customerId: row.customer_id,
    followupDate: row.followup_date,
    followupType: row.followup_type,
    channel: row.channel,
    content: row.content,
    feedback: row.feedback,
    hasAppointment: row.has_appointment === 1,
    appointmentDate: row.appointment_date,
    createdAt: row.created_at,
  };
}

export function rowToFollowupTask(row: DbRow) {
  return {
    id: row.id,
    customerId: row.customer_id,
    taskType: row.task_type,
    anniversaryType: row.anniversary_type,
    taskDate: row.task_date,
    dueDate: row.due_date,
    urgency: row.urgency,
    status: row.status,
    followupId: row.followup_id,
    daysUntil: row.days_until,
    daysInactive: row.days_inactive,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    followup: undefined,
    customer: undefined,
  };
}
