import { Router, Request, Response } from 'express';
import { db } from '../db';
import { rowToCustomer, rowToFollowup, rowToFollowupTask } from '../db/init';
import { generateDailyTasks, getRuleConfig } from '../utils/followupRules';
import type { FollowupTaskWithCustomer } from '../../shared/types';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const {
    status,
    taskType,
    date,
    startDate,
    endDate,
    customerId,
    urgency,
    includeCustomer = 'true',
    sortBy = 'urgency',
    sortOrder = 'desc',
  } = req.query;

  let sql = `
    SELECT ft.*, ${includeCustomer === 'true' ? 'c.*, ' : ''}
           f.followup_date, f.followup_type, f.channel, f.content,
           f.feedback, f.has_appointment, f.appointment_date
    FROM followup_tasks ft
    LEFT JOIN customers c ON ft.customer_id = c.id
    LEFT JOIN followups f ON ft.followup_id = f.id
    WHERE 1=1
  `;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const params: any[] = [];

  if (status) {
    sql += ' AND ft.status = ?';
    params.push(status);
  }

  if (taskType) {
    sql += ' AND ft.task_type = ?';
    params.push(taskType);
  }

  if (date) {
    sql += ' AND ft.task_date = ?';
    params.push(date);
  }

  if (startDate) {
    sql += ' AND ft.task_date >= ?';
    params.push(startDate);
  }

  if (endDate) {
    sql += ' AND ft.task_date <= ?';
    params.push(endDate);
  }

  if (customerId) {
    sql += ' AND ft.customer_id = ?';
    params.push(customerId);
  }

  if (urgency) {
    sql += ' AND ft.urgency = ?';
    params.push(Number(urgency));
  }

  const sortFields: Record<string, string> = {
    urgency: 'ft.urgency',
    dueDate: 'ft.due_date',
    taskDate: 'ft.task_date',
    status: 'ft.status',
    createdAt: 'ft.created_at',
  };

  const orderField = sortFields[sortBy as string] || 'ft.urgency';
  const orderDir = sortOrder === 'asc' ? 'ASC' : 'DESC';

  sql += ` ORDER BY ${orderField} ${orderDir}, ft.due_date ASC, ft.created_at DESC`;

  const rows = db.prepare(sql).all(params);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = rows.map((row: any) => {
    const task = rowToFollowupTask(row);
    if (includeCustomer === 'true') {
      (task as FollowupTaskWithCustomer).customer = rowToCustomer(row);
    }
    if (row.followup_id) {
      task.followup = rowToFollowup(row);
    }
    return task;
  });

  res.json(result);
});

router.get('/today', (req: Request, res: Response) => {
  const today = new Date().toISOString().split('T')[0];

  const sql = `
    SELECT ft.*, c.*,
           f.followup_date, f.followup_type, f.channel, f.content,
           f.feedback, f.has_appointment, f.appointment_date
    FROM followup_tasks ft
    LEFT JOIN customers c ON ft.customer_id = c.id
    LEFT JOIN followups f ON ft.followup_id = f.id
    WHERE ft.task_date = ?
    ORDER BY ft.urgency DESC, ft.due_date ASC, ft.created_at DESC
  `;

  const rows = db.prepare(sql).all(today);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = rows.map((row: any) => {
    const task = rowToFollowupTask(row) as FollowupTaskWithCustomer;
    task.customer = rowToCustomer(row);
    if (row.followup_id) {
      task.followup = rowToFollowup(row);
    }
    return task;
  });

  res.json(result);
});

router.get('/stats', (req: Request, res: Response) => {
  const { date } = req.query;
  const targetDate = date ? String(date) : new Date().toISOString().split('T')[0];

  const taskStats = db
    .prepare(
      `
    SELECT
      COUNT(*) as total_tasks,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_tasks,
      SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) as processing_tasks,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_tasks,
      SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_tasks
    FROM followup_tasks
    WHERE task_date = ?
  `,
    )
    .get(targetDate) as {
    total_tasks: number;
    pending_tasks: number;
    processing_tasks: number;
    completed_tasks: number;
    cancelled_tasks: number;
  };

  const conversionStats = db
    .prepare(
      `
    SELECT
      COUNT(DISTINCT ft.id) as completed_with_followup,
      COALESCE(SUM(f.has_appointment), 0) as conversion_count
    FROM followup_tasks ft
    LEFT JOIN followups f ON ft.followup_id = f.id
    WHERE ft.task_date = ? AND ft.status = 'completed'
  `,
    )
    .get(targetDate) as {
    completed_with_followup: number;
    conversion_count: number;
  };

  const totalTasks = taskStats.total_tasks || 0;
  const completedTasks = taskStats.completed_tasks || 0;
  const conversionCount = conversionStats.conversion_count || 0;

  res.json({
    totalTasks,
    pendingTasks: taskStats.pending_tasks || 0,
    processingTasks: taskStats.processing_tasks || 0,
    completedTasks,
    cancelledTasks: taskStats.cancelled_tasks || 0,
    completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    conversionCount,
    conversionRate: completedTasks > 0 ? Math.round((conversionCount / completedTasks) * 100) : 0,
  });
});

router.post('/generate', (req: Request, res: Response) => {
  const { date } = req.body;
  const generateDate = date ? new Date(date) : new Date();

  try {
    const count = generateDailyTasks(getRuleConfig(), generateDate);
    res.json({
      success: true,
      message: `成功生成 ${count} 条回访任务`,
      count,
      date: generateDate.toISOString().split('T')[0],
    });
  } catch (error) {
    console.error('生成回访任务失败:', error);
    res.status(500).json({
      success: false,
      error: '生成回访任务失败',
    });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  const sql = `
    SELECT ft.*, c.*,
           f.followup_date, f.followup_type, f.channel, f.content,
           f.feedback, f.has_appointment, f.appointment_date
    FROM followup_tasks ft
    LEFT JOIN customers c ON ft.customer_id = c.id
    LEFT JOIN followups f ON ft.followup_id = f.id
    WHERE ft.id = ?
  `;

  const row = db.prepare(sql).get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: '回访任务不存在' });
  }

  const task = rowToFollowupTask(row) as FollowupTaskWithCustomer;
  task.customer = rowToCustomer(row);
  if (row.followup_id) {
    task.followup = rowToFollowup(row);
  }

  res.json(task);
});

router.put('/:id/status', (req: Request, res: Response) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'processing', 'completed', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: '无效的任务状态' });
  }

  const result = db
    .prepare(
      `
    UPDATE followup_tasks
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `,
    )
    .run(status, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: '回访任务不存在' });
  }

  const row = db.prepare('SELECT * FROM followup_tasks WHERE id = ?').get(req.params.id);
  res.json(rowToFollowupTask(row));
});

router.post('/:id/complete', (req: Request, res: Response) => {
  const taskId = req.params.id;
  const { channel, content, feedback, hasAppointment, appointmentDate } = req.body;

  const taskRow = db.prepare('SELECT * FROM followup_tasks WHERE id = ?').get(taskId);
  if (!taskRow) {
    return res.status(404).json({ error: '回访任务不存在' });
  }

  const task = rowToFollowupTask(taskRow);
  if (task.status === 'completed') {
    return res.status(400).json({ error: '任务已完成，请勿重复提交' });
  }

  const insertFollowupStmt = db.prepare(`
    INSERT INTO followups (
      customer_id, followup_date, followup_type, channel, content,
      feedback, has_appointment, appointment_date, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `);

  const followupResult = insertFollowupStmt.run(
    task.customerId,
    new Date().toISOString().split('T')[0],
    task.taskType,
    channel,
    content,
    feedback || null,
    hasAppointment ? 1 : 0,
    appointmentDate || null,
  );

  db.prepare(
    `
    UPDATE followup_tasks
    SET status = 'completed', followup_id = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `,
  ).run(followupResult.lastInsertRowid, taskId);

  const sql = `
    SELECT ft.*, c.*,
           f.followup_date, f.followup_type, f.channel, f.content,
           f.feedback, f.has_appointment, f.appointment_date
    FROM followup_tasks ft
    LEFT JOIN customers c ON ft.customer_id = c.id
    LEFT JOIN followups f ON ft.followup_id = f.id
    WHERE ft.id = ?
  `;

  const row = db.prepare(sql).get(taskId);
  const completedTask = rowToFollowupTask(row) as FollowupTaskWithCustomer;
  completedTask.customer = rowToCustomer(row);
  completedTask.followup = rowToFollowup(row);

  res.status(201).json(completedTask);
});

router.delete('/:id', (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM followup_tasks WHERE id = ?').run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: '回访任务不存在' });
  }

  res.json({ success: true, message: '任务已删除' });
});

router.get('/rules/config', (req: Request, res: Response) => {
  res.json(getRuleConfig());
});

export default router;
