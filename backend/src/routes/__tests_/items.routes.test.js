const request = require('supertest');
const express = require('express');
const fs = require('fs').promises;

// Mock fs.promises
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
    writeFile: jest.fn(),
  },
}));

const itemsRouter = require('../items');

describe('Items API Routes', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/items', itemsRouter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ---------- HAPPY PATHS ----------

  test('GET /api/items should return all items', async () => {
    const mockData = [
      { id: 1, name: 'Apple', price: 10 },
      { id: 2, name: 'Banana', price: 20 },
    ];
    fs.readFile.mockResolvedValue(JSON.stringify(mockData));

    const res = await request(app).get('/api/items');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(fs.readFile).toHaveBeenCalledTimes(1);
  });

  test('GET /api/items?q=app should filter items by name', async () => {
    const mockData = [
      { id: 1, name: 'Apple', price: 10 },
      { id: 2, name: 'Banana', price: 20 },
    ];
    fs.readFile.mockResolvedValue(JSON.stringify(mockData));

    const res = await request(app).get('/api/items?q=app');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].name).toBe('Apple');
  });

  test('GET /api/items?limit=1 should limit results', async () => {
    const mockData = [
      { id: 1, name: 'A' },
      { id: 2, name: 'B' },
    ];
    fs.readFile.mockResolvedValue(JSON.stringify(mockData));

    const res = await request(app).get('/api/items?limit=1');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('GET /api/items/:id should return matching item', async () => {
    const mockData = [
      { id: 1, name: 'A' },
      { id: 2, name: 'B' },
    ];
    fs.readFile.mockResolvedValue(JSON.stringify(mockData));

    const res = await request(app).get('/api/items/2');

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('B');
  });

  test('POST /api/items should add new item', async () => {
    const mockData = [{ id: 1, name: 'A' }];
    fs.readFile.mockResolvedValue(JSON.stringify(mockData));
    fs.writeFile.mockResolvedValue();

    const newItem = { name: 'B', price: 100 };

    const res = await request(app)
      .post('/api/items')
      .send(newItem)
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('B');
    expect(fs.writeFile).toHaveBeenCalledTimes(1);
  });

  // ---------- ERROR CASES ----------

  test('GET /api/items should handle read error', async () => {
    fs.readFile.mockRejectedValue(new Error('File read error'));

    const res = await request(app).get('/api/items');

    expect(res.status).toBe(500);
  });

  test('GET /api/items/:id should return 404 if item not found', async () => {
    const mockData = [{ id: 1, name: 'Apple' }];
    fs.readFile.mockResolvedValue(JSON.stringify(mockData));

    const res = await request(app).get('/api/items/999');

    expect(res.status).toBe(404);
    expect(res.text).toContain('Item not found');
  });

  test('POST /api/items should handle write error', async () => {
    const mockData = [{ id: 1, name: 'A' }];
    fs.readFile.mockResolvedValue(JSON.stringify(mockData));
    fs.writeFile.mockRejectedValue(new Error('Write failed'));

    const res = await request(app)
      .post('/api/items')
      .send({ name: 'X' });

    expect(res.status).toBe(500);
  });
});