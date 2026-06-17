import { Router, Request, Response } from 'express';
import { db } from '../db';
import { rowToPhotoshoot } from '../db/init';
import { calculateCustomerTier } from '../utils/tier';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const { customerId, shootDate, shootType, packageName, amount, photoCount, notes, thumbnailUrl } = req.body;

  const result = db.prepare(`
    INSERT INTO photoshoots (customer_id, shoot_date, shoot_type, package_name, amount, photo_count, notes, thumbnail_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(customerId, shootDate, shootType, packageName, amount, photoCount || 0, notes || null, thumbnailUrl || null);

  const stats = db.prepare(`
    SELECT COUNT(*) as visits, COALESCE(SUM(amount), 0) as spent 
    FROM photoshoots 
    WHERE customer_id = ?
  `).get(customerId) as { visits: number; spent: number };

  const tier = calculateCustomerTier(stats.visits, stats.spent);
  db.prepare(`
    UPDATE customers 
    SET total_visits = ?, total_spent = ?, last_visit_date = ?, tier = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(stats.visits, stats.spent, shootDate, tier, customerId);

  const row = db.prepare('SELECT * FROM photoshoots WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(rowToPhotoshoot(row));
});

router.get('/:id', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM photoshoots WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: '拍摄记录不存在' });
  }
  res.json(rowToPhotoshoot(row));
});

export default router;
