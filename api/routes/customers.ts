import { Router, Request, Response } from 'express';
import { db } from '../db';
import { rowToCustomer, rowToPhotoshoot } from '../db/init';
import { calculateCustomerTier } from '../utils/tier';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { tier, keyword, inactiveDays, minSpent, maxSpent } = req.query;

  let sql = 'SELECT * FROM customers WHERE 1=1';
  const params: unknown[] = [];

  if (tier && tier !== 'all') {
    sql += ' AND tier = ?';
    params.push(tier);
  }
  if (keyword) {
    sql += ' AND (name LIKE ? OR phone LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }
  if (inactiveDays) {
    sql += ' AND (last_visit_date IS NULL OR julianday("now") - julianday(last_visit_date) > ?)';
    params.push(inactiveDays);
  }
  if (minSpent) {
    sql += ' AND total_spent >= ?';
    params.push(minSpent);
  }
  if (maxSpent) {
    sql += ' AND total_spent <= ?';
    params.push(maxSpent);
  }

  sql += ' ORDER BY total_spent DESC, last_visit_date DESC';

  const rows = db.prepare(sql).all(params);
  const customers = rows.map(rowToCustomer);
  res.json(customers);
});

router.get('/:id', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: '客户不存在' });
  }
  res.json(rowToCustomer(row));
});

router.get('/:id/photoshoots', (req: Request, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM photoshoots WHERE customer_id = ? ORDER BY shoot_date DESC')
    .all(req.params.id);
  const photoshoots = rows.map(rowToPhotoshoot);
  res.json(photoshoots);
});

router.get('/:id/family', (req: Request, res: Response) => {
  const customer = db
    .prepare('SELECT family_id FROM customers WHERE id = ?')
    .get(req.params.id) as { family_id: string };
  if (!customer?.family_id) {
    return res.json({ id: '', familyName: '', members: [] });
  }

  const family = db.prepare('SELECT * FROM families WHERE id = ?').get(customer.family_id) as {
    id: string;
    family_name: string;
  };
  const members = db
    .prepare(
      `
    SELECT id, name, family_role, tier, total_visits, total_spent 
    FROM customers 
    WHERE family_id = ? AND id != ?
    ORDER BY id
  `,
    )
    .all(customer.family_id, req.params.id);

  res.json({
    id: family.id,
    familyName: family.family_name,
    members: members.map((m: Record<string, unknown>) => ({
      customerId: m.id,
      name: m.name,
      relationship: m.family_role,
      tier: m.tier,
      totalVisits: m.total_visits,
      totalSpent: m.total_spent,
    })),
  });
});

router.post('/', (req: Request, res: Response) => {
  const { name, phone, address, weddingAnniversary, birthday, familyId, familyRole } = req.body;
  const tier = calculateCustomerTier(0, 0);

  const result = db
    .prepare(
      `
    INSERT INTO customers (name, phone, address, wedding_anniversary, birthday, family_id, family_role, tier)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `,
    )
    .run(
      name,
      phone,
      address || null,
      weddingAnniversary || null,
      birthday || null,
      familyId || null,
      familyRole || null,
      tier,
    );

  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(rowToCustomer(row));
});

router.put('/:id', (req: Request, res: Response) => {
  const { name, phone, address, weddingAnniversary, birthday, familyId, familyRole } = req.body;

  db.prepare(
    `
    UPDATE customers 
    SET name = ?, phone = ?, address = ?, wedding_anniversary = ?, birthday = ?, 
        family_id = ?, family_role = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `,
  ).run(
    name,
    phone,
    address || null,
    weddingAnniversary || null,
    birthday || null,
    familyId || null,
    familyRole || null,
    req.params.id,
  );

  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: '客户不存在' });
  }
  res.json(rowToCustomer(row));
});

export default router;
