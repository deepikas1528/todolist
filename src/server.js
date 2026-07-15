const express = require('express');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

const validStatuses = ['todo', 'in_progress', 'blocked', 'done'];
const validPriorities = ['low', 'medium', 'high', 'urgent'];
const validItemCategories = ['office', 'electronics', 'kitchen', 'misc'];

const tasks = [
  {
    id: 'task-001',
    title: 'Write API outline',
    description: 'Draft the task API endpoints and payloads.',
    status: 'done',
    priority: 'high',
    owner: 'Deepika',
    labels: ['api', 'design'],
    dueDate: '2026-07-20',
    createdAt: '2026-07-14T09:00:00.000Z',
    updatedAt: '2026-07-14T09:30:00.000Z'
  },
  {
    id: 'task-002',
    title: 'Mock task records',
    description: 'Prepare sample data for local testing.',
    status: 'in_progress',
    priority: 'medium',
    owner: 'Arjun',
    labels: ['mock', 'setup'],
    dueDate: '2026-07-22',
    createdAt: '2026-07-14T10:00:00.000Z',
    updatedAt: '2026-07-14T10:00:00.000Z'
  }
];

const items = [
  {
    id: 'item-001',
    name: 'Notebook',
    description: 'A5 ruled notebook for meeting notes.',
    sku: 'NBK-100',
    quantity: 24,
    reorderLevel: 10,
    category: 'office',
    location: 'Shelf-A1',
    price: 4.99,
    createdAt: '2026-07-14T09:15:00.000Z',
    updatedAt: '2026-07-14T09:15:00.000Z'
  },
  {
    id: 'item-002',
    name: 'Wireless Mouse',
    description: 'Compact mouse for travel setup.',
    sku: 'MOU-210',
    quantity: 8,
    reorderLevel: 6,
    category: 'electronics',
    location: 'Drawer-B2',
    price: 19.5,
    createdAt: '2026-07-14T10:15:00.000Z',
    updatedAt: '2026-07-14T10:15:00.000Z'
  }
];

function findTask(taskId) {
  return tasks.find((task) => task.id === taskId);
}

function findItem(itemId) {
  return items.find((item) => item.id === itemId);
}

function validateTaskInput(payload, { partial = false } = {}) {
  const errors = [];

  if (!partial || Object.hasOwn(payload, 'title')) {
    if (typeof payload.title !== 'string' || payload.title.trim().length < 3) {
      errors.push('title must be a string with at least 3 characters');
    }
  }

  if (Object.hasOwn(payload, 'description') && typeof payload.description !== 'string') {
    errors.push('description must be a string');
  }

  if (!partial || Object.hasOwn(payload, 'owner')) {
    if (typeof payload.owner !== 'string' || payload.owner.trim().length < 2) {
      errors.push('owner must be a string with at least 2 characters');
    }
  }

  if (Object.hasOwn(payload, 'labels')) {
    if (!Array.isArray(payload.labels) || payload.labels.some((label) => typeof label !== 'string' || label.trim().length === 0)) {
      errors.push('labels must be an array of non-empty strings');
    }
  }

  if (!partial || Object.hasOwn(payload, 'status')) {
    if (!validStatuses.includes(payload.status)) {
      errors.push(`status must be one of: ${validStatuses.join(', ')}`);
    }
  }

  if (!partial || Object.hasOwn(payload, 'priority')) {
    if (!validPriorities.includes(payload.priority)) {
      errors.push(`priority must be one of: ${validPriorities.join(', ')}`);
    }
  }

  if (Object.hasOwn(payload, 'dueDate')) {
    const dueDate = new Date(payload.dueDate);
    if (Number.isNaN(dueDate.getTime())) {
      errors.push('dueDate must be a valid ISO 8601 date string');
    }
  }

  return errors;
}

function validateItemInput(payload, { partial = false } = {}) {
  const errors = [];

  if (!partial || Object.hasOwn(payload, 'name')) {
    if (typeof payload.name !== 'string' || payload.name.trim().length < 2) {
      errors.push('name must be a string with at least 2 characters');
    }
  }

  if (Object.hasOwn(payload, 'description') && typeof payload.description !== 'string') {
    errors.push('description must be a string');
  }

  if (!partial || Object.hasOwn(payload, 'sku')) {
    if (typeof payload.sku !== 'string' || payload.sku.trim().length < 3) {
      errors.push('sku must be a string with at least 3 characters');
    }
  }

  if (!partial || Object.hasOwn(payload, 'quantity')) {
    if (!Number.isInteger(payload.quantity) || payload.quantity < 0) {
      errors.push('quantity must be a non-negative integer');
    }
  }

  if (!partial || Object.hasOwn(payload, 'reorderLevel')) {
    if (!Number.isInteger(payload.reorderLevel) || payload.reorderLevel < 0) {
      errors.push('reorderLevel must be a non-negative integer');
    }
  }

  if (!partial || Object.hasOwn(payload, 'category')) {
    if (!validItemCategories.includes(payload.category)) {
      errors.push(`category must be one of: ${validItemCategories.join(', ')}`);
    }
  }

  if (!partial || Object.hasOwn(payload, 'price')) {
    if (typeof payload.price !== 'number' || payload.price < 0) {
      errors.push('price must be a non-negative number');
    }
  }

  if (!partial || Object.hasOwn(payload, 'location')) {
    if (typeof payload.location !== 'string' || payload.location.trim().length < 2) {
      errors.push('location must be a string with at least 2 characters');
    }
  }

  return errors;
}

app.get('/', (req, res) => {
  res.json({
    message: 'Opsboard Lite API is running.',
    endpoints: ['/overview', '/tasks', '/tasks/:id', '/items', '/items/:id', '/items/:id/restock']
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/overview', (req, res) => {
  const lowStockItems = items.filter((item) => item.quantity <= item.reorderLevel);

  res.json({
    data: {
      tasks: {
        total: tasks.length,
        done: tasks.filter((task) => task.status === 'done').length,
        blocked: tasks.filter((task) => task.status === 'blocked').length
      },
      inventory: {
        totalItems: items.length,
        lowStockCount: lowStockItems.length,
        lowStockItemIds: lowStockItems.map((item) => item.id)
      }
    }
  });
});

app.get('/tasks', (req, res) => {
  const { status, priority } = req.query;

  let result = [...tasks];

  if (status) {
    result = result.filter((task) => task.status === status);
  }

  if (priority) {
    result = result.filter((task) => task.priority === priority);
  }

  res.json({
    data: result,
    meta: {
      total: result.length
    }
  });
});

app.get('/tasks/:id', (req, res) => {
  const task = findTask(req.params.id);

  if (!task) {
    return res.status(404).json({
      error: {
        code: 'TASK_NOT_FOUND',
        message: 'Task not found'
      }
    });
  }

  return res.json({ data: task });
});

app.post('/tasks', (req, res) => {
  const errors = validateTaskInput(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid',
        details: errors
      }
    });
  }

  const now = new Date().toISOString();
  const task = {
    id: `task-${String(tasks.length + 1).padStart(3, '0')}`,
    title: req.body.title.trim(),
    description: req.body.description || '',
    status: req.body.status,
    priority: req.body.priority,
    owner: req.body.owner.trim(),
    labels: req.body.labels || [],
    dueDate: req.body.dueDate || null,
    createdAt: now,
    updatedAt: now
  };

  tasks.push(task);

  return res.status(201).json({ data: task });
});

app.put('/tasks/:id', (req, res) => {
  const task = findTask(req.params.id);

  if (!task) {
    return res.status(404).json({
      error: {
        code: 'TASK_NOT_FOUND',
        message: 'Task not found'
      }
    });
  }

  const errors = validateTaskInput(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid',
        details: errors
      }
    });
  }

  task.title = req.body.title.trim();
  task.description = req.body.description || '';
  task.status = req.body.status;
  task.priority = req.body.priority;
  task.owner = req.body.owner.trim();
  task.labels = req.body.labels || [];
  task.dueDate = req.body.dueDate || null;
  task.updatedAt = new Date().toISOString();

  return res.json({ data: task });
});

app.patch('/tasks/:id', (req, res) => {
  const task = findTask(req.params.id);

  if (!task) {
    return res.status(404).json({
      error: {
        code: 'TASK_NOT_FOUND',
        message: 'Task not found'
      }
    });
  }

  const errors = validateTaskInput(req.body, { partial: true });

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid',
        details: errors
      }
    });
  }

  if (Object.hasOwn(req.body, 'title')) {
    task.title = req.body.title.trim();
  }

  if (Object.hasOwn(req.body, 'description')) {
    task.description = req.body.description;
  }

  if (Object.hasOwn(req.body, 'status')) {
    task.status = req.body.status;
  }

  if (Object.hasOwn(req.body, 'priority')) {
    task.priority = req.body.priority;
  }

  if (Object.hasOwn(req.body, 'owner')) {
    task.owner = req.body.owner.trim();
  }

  if (Object.hasOwn(req.body, 'labels')) {
    task.labels = req.body.labels;
  }

  if (Object.hasOwn(req.body, 'dueDate')) {
    task.dueDate = req.body.dueDate;
  }

  task.updatedAt = new Date().toISOString();

  return res.json({ data: task });
});

app.delete('/tasks/:id', (req, res) => {
  const index = tasks.findIndex((task) => task.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({
      error: {
        code: 'TASK_NOT_FOUND',
        message: 'Task not found'
      }
    });
  }

  tasks.splice(index, 1);
  return res.status(204).send();
});

app.get('/items', (req, res) => {
  const { category } = req.query;

  let result = [...items];

  if (category) {
    result = result.filter((item) => item.category === category);
  }

  res.json({
    data: result,
    meta: {
      total: result.length
    }
  });
});

app.get('/items/:id', (req, res) => {
  const item = findItem(req.params.id);

  if (!item) {
    return res.status(404).json({
      error: {
        code: 'ITEM_NOT_FOUND',
        message: 'Item not found'
      }
    });
  }

  return res.json({ data: item });
});

app.post('/items', (req, res) => {
  const errors = validateItemInput(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid',
        details: errors
      }
    });
  }

  const now = new Date().toISOString();
  const item = {
    id: `item-${String(items.length + 1).padStart(3, '0')}`,
    name: req.body.name.trim(),
    description: req.body.description || '',
    sku: req.body.sku.trim(),
    quantity: req.body.quantity,
    reorderLevel: req.body.reorderLevel,
    category: req.body.category,
    location: req.body.location.trim(),
    price: req.body.price,
    createdAt: now,
    updatedAt: now
  };

  items.push(item);

  return res.status(201).json({ data: item });
});

app.put('/items/:id', (req, res) => {
  const item = findItem(req.params.id);

  if (!item) {
    return res.status(404).json({
      error: {
        code: 'ITEM_NOT_FOUND',
        message: 'Item not found'
      }
    });
  }

  const errors = validateItemInput(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid',
        details: errors
      }
    });
  }

  item.name = req.body.name.trim();
  item.description = req.body.description || '';
  item.sku = req.body.sku.trim();
  item.quantity = req.body.quantity;
  item.reorderLevel = req.body.reorderLevel;
  item.category = req.body.category;
  item.location = req.body.location.trim();
  item.price = req.body.price;
  item.updatedAt = new Date().toISOString();

  return res.json({ data: item });
});

app.patch('/items/:id', (req, res) => {
  const item = findItem(req.params.id);

  if (!item) {
    return res.status(404).json({
      error: {
        code: 'ITEM_NOT_FOUND',
        message: 'Item not found'
      }
    });
  }

  const errors = validateItemInput(req.body, { partial: true });

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid',
        details: errors
      }
    });
  }

  if (Object.hasOwn(req.body, 'name')) {
    item.name = req.body.name.trim();
  }

  if (Object.hasOwn(req.body, 'description')) {
    item.description = req.body.description;
  }

  if (Object.hasOwn(req.body, 'sku')) {
    item.sku = req.body.sku.trim();
  }

  if (Object.hasOwn(req.body, 'quantity')) {
    item.quantity = req.body.quantity;
  }

  if (Object.hasOwn(req.body, 'reorderLevel')) {
    item.reorderLevel = req.body.reorderLevel;
  }

  if (Object.hasOwn(req.body, 'category')) {
    item.category = req.body.category;
  }

  if (Object.hasOwn(req.body, 'location')) {
    item.location = req.body.location.trim();
  }

  if (Object.hasOwn(req.body, 'price')) {
    item.price = req.body.price;
  }

  item.updatedAt = new Date().toISOString();

  return res.json({ data: item });
});

app.delete('/items/:id', (req, res) => {
  const index = items.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({
      error: {
        code: 'ITEM_NOT_FOUND',
        message: 'Item not found'
      }
    });
  }

  items.splice(index, 1);
  return res.status(204).send();
});

app.post('/items/:id/restock', (req, res) => {
  const item = findItem(req.params.id);

  if (!item) {
    return res.status(404).json({
      error: {
        code: 'ITEM_NOT_FOUND',
        message: 'Item not found'
      }
    });
  }

  const amount = req.body.amount;
  if (!Number.isInteger(amount) || amount <= 0) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid',
        details: ['amount must be a positive integer']
      }
    });
  }

  item.quantity += amount;
  item.updatedAt = new Date().toISOString();

  return res.json({ data: item });
});

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: 'Route not found'
    }
  });
});

app.listen(port, () => {
  console.log(`Task and inventory API running on http://localhost:${port}`);
});