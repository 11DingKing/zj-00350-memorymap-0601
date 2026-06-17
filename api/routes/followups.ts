import { Router, Request, Response } from 'express';
import { db } from '../db';
import { rowToCustomer, rowToFollowup } from '../db/init';

const router = Router();

router.get('/pending', (req: Request, res: Response) => {
  const anniversaryDays = Number(req.query.anniversaryDays || 30);
  const inactiveDays = Number(req.query.inactiveDays || 365);

  const anniversaryCustomers = db.prepare(`
    SELECT c.*,
      CASE 
        WHEN wedding_anniversary IS NOT NULL 
          AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', wedding_anniversary) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', wedding_anniversary) - strftime('%d', 'now')) || ' days')) 
              - julianday('now') BETWEEN 0 AND ?
          AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', wedding_anniversary) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', wedding_anniversary) - strftime('%d', 'now')) || ' days')) 
              - julianday('now') >= 0
        THEN julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', wedding_anniversary) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', wedding_anniversary) - strftime('%d', 'now')) || ' days')) 
              - julianday('now')
        WHEN birthday IS NOT NULL 
          AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', birthday) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', birthday) - strftime('%d', 'now')) || ' days')) 
              - julianday('now') BETWEEN 0 AND ?
          AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', birthday) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', birthday) - strftime('%d', 'now')) || ' days')) 
              - julianday('now') >= 0
        THEN julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', birthday) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', birthday) - strftime('%d', 'now')) || ' days')) 
              - julianday('now')
      END as days_until,
      CASE 
        WHEN wedding_anniversary IS NOT NULL 
          AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', wedding_anniversary) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', wedding_anniversary) - strftime('%d', 'now')) || ' days')) 
              - julianday('now') BETWEEN 0 AND ?
        THEN 'wedding'
        WHEN birthday IS NOT NULL 
          AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', birthday) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', birthday) - strftime('%d', 'now')) || ' days')) 
              - julianday('now') BETWEEN 0 AND ?
        THEN 'birthday'
      END as anniversary_type
    FROM customers c
    WHERE 
      (wedding_anniversary IS NOT NULL 
        AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', wedding_anniversary) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', wedding_anniversary) - strftime('%d', 'now')) || ' days')) 
              - julianday('now') BETWEEN 0 AND ?)
      OR (birthday IS NOT NULL 
        AND julianday(strftime('%Y-%m-%d', 'now', '+' || (strftime('%m', birthday) - strftime('%m', 'now')) || ' months', 
              '+' || (strftime('%d', birthday) - strftime('%d', 'now')) || ' days')) 
              - julianday('now') BETWEEN 0 AND ?)
    ORDER BY days_until ASC
  `).all(anniversaryDays, anniversaryDays, anniversaryDays, anniversaryDays, anniversaryDays, anniversaryDays);

  const inactiveCustomers = db.prepare(`
    SELECT c.*, 
      julianday('now') - julianday(last_visit_date) as days_inactive
    FROM customers c
    WHERE last_visit_date IS NOT NULL 
      AND julianday('now') - julianday(last_visit_date) > ?
    ORDER BY days_inactive DESC
    LIMIT 20
  `).all(inactiveDays);

  const anniversaryResult = anniversaryCustomers.map((row: any) => ({
    ...rowToCustomer(row),
    followupReason: 'anniversary' as const,
    anniversaryType: row.anniversary_type,
    daysUntil: Math.round(row.days_until),
  }));

  const inactiveResult = inactiveCustomers.map((row: any) => ({
    ...rowToCustomer(row),
    followupReason: 'inactive' as const,
    daysInactive: Math.round(row.days_inactive),
  }));

  res.json([...anniversaryResult, ...inactiveResult]);
});

router.get('/', (req: Request, res: Response) => {
  const { customerId } = req.query;
  let sql = 'SELECT * FROM followups';
  const params: any[] = [];

  if (customerId) {
    sql += ' WHERE customer_id = ?';
    params.push(customerId);
  }
  sql += ' ORDER BY followup_date DESC';

  const rows = db.prepare(sql).all(params);
  res.json(rows.map(rowToFollowup));
});

router.post('/', (req: Request, res: Response) => {
  const { customerId, followupDate, followupType, channel, content, feedback, hasAppointment, appointmentDate } = req.body;

  const result = db.prepare(`
    INSERT INTO followups (customer_id, followup_date, followup_type, channel, content, feedback, has_appointment, appointment_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    customerId,
    followupDate,
    followupType,
    channel,
    content,
    feedback || null,
    hasAppointment ? 1 : 0,
    appointmentDate || null
  );

  const row = db.prepare('SELECT * FROM followups WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(rowToFollowup(row));
});

router.get('/:id', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM followups WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: '回访记录不存在' });
  }
  res.json(rowToFollowup(row));
});

export default router;
