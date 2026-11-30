import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import app from '../src/server.js';
import { Inquiry } from '../src/models/Inquiry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

describe('Customer Inquiry API Endpoints', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0 && process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    }
  }, 10000);

  afterAll(async () => {
    await mongoose.connection.collection('inquiries').deleteMany({ name: 'Rohan Sharma' }).catch(() => {});
    await mongoose.connection.collection('notifications').deleteMany({ customerName: 'Rohan Sharma' }).catch(() => {});
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  it('POST /api/inquiries should reject submission if name or phone or message is missing', async () => {
    const res = await request(app).post('/api/inquiries').send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/inquiries should reject submission if phone is invalid', async () => {
    const res = await request(app).post('/api/inquiries').send({
      name: 'Test Customer',
      phone: '123',
      message: 'Need general service quote',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/inquiries should successfully create an inquiry with valid payload', async () => {
    const res = await request(app).post('/api/inquiries').send({
      name: 'Rohan Sharma',
      phone: '9876543210',
      email: 'rohan@example.com',
      serviceCentreName: 'Ahmedabad Central Service Centre',
      message: 'Need a customized engine diagnostic quote for my Honda City.',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('_id');
    expect(res.body.data.name).toBe('Rohan Sharma');
    expect(res.body.data.status).toBe('New');
  }, 10000);

  it('GET /api/inquiries should reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/inquiries');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
