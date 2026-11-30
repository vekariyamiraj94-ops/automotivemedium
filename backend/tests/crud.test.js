import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import app from '../src/server.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

describe('CRUD & MongoDB Aggregation Endpoints', () => {
  let createdBookingId = null;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0 && process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    }
  }, 10000);

  afterAll(async () => {
    if (createdBookingId) {
      await mongoose.connection.collection('bookings').deleteOne({ _id: new mongoose.Types.ObjectId(createdBookingId) }).catch(() => {});
      await mongoose.connection.collection('notifications').deleteMany({ customerName: 'Aarav Patel' }).catch(() => {});
      await mongoose.connection.collection('customers').deleteMany({ name: 'Aarav Patel' }).catch(() => {});
      await mongoose.connection.collection('vehicles').deleteMany({ regNumber: 'GJ01AB1234' }).catch(() => {});
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  it('GET /api/customers should return list of customers', async () => {
    const res = await request(app).get('/api/customers');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/service-packages should return active service packages', async () => {
    const res = await request(app).get('/api/service-packages');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/inventory should return inventory parts', async () => {
    const res = await request(app).get('/api/inventory');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/service-centres should return workshop network centres', async () => {
    const res = await request(app).get('/api/service-centres');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/bookings should return service bookings', async () => {
    const res = await request(app).get('/api/bookings');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /api/bookings should create a booking with the 6 new fields', async () => {
    const newBooking = {
      customerName: 'Aarav Patel',
      phoneNumber: '9876543210',
      vehicleName: 'Hyundai Creta SX',
      vehicleNumber: 'GJ01AB1234',
      bookingDate: new Date().toISOString(),
      serviceType: 'Brake Service',
    };
    const res = await request(app).post('/api/bookings').send(newBooking);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('success', true);
    createdBookingId = res.body.data._id;
    expect(res.body.data).toHaveProperty('bookingNumber');
    expect(res.body.data.customerName).toBe('Aarav Patel');
    expect(res.body.data.phoneNumber).toBe('9876543210');
    expect(res.body.data.vehicleName).toBe('Hyundai Creta SX');
    expect(res.body.data.vehicleNumber).toBe('GJ01AB1234');
    expect(res.body.data.serviceType).toBe('Brake Service');
  });

  it('POST /api/bookings should reject invalid phone number with 400', async () => {
    const invalidBooking = {
      customerName: 'Aarav Patel',
      phoneNumber: '12345',
      vehicleName: 'Creta',
      vehicleNumber: 'GJ01AB1234',
      serviceType: 'Oil Change',
    };
    const res = await request(app).post('/api/bookings').send(invalidBooking);
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('success', false);
    expect(res.body.message).toMatch(/10-digit/i);
  });

  it('GET /api/reports/dashboard-kpis should return aggregated MongoDB KPIs', async () => {
    const res = await request(app).get('/api/reports/dashboard-kpis');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body.data).toHaveProperty('totalBookings');
    expect(res.body.data).toHaveProperty('totalRevenue');
  });

  it('GET /api/reports/bookings-by-brand should execute MongoDB aggregation pipeline', async () => {
    const res = await request(app).get('/api/reports/bookings-by-brand');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/reports/monthly-revenue should execute monthly revenue pipeline', async () => {
    const res = await request(app).get('/api/reports/monthly-revenue');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/bookings/autocomplete should return smart customer suggestions', async () => {
    const res = await request(app)
      .get('/api/bookings/autocomplete')
      .query({ field: 'customer', query: 'a' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/bookings/autocomplete should return smart plate suggestions', async () => {
    const res = await request(app)
      .get('/api/bookings/autocomplete')
      .query({ field: 'plate', query: 'GJ' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/bookings/autocomplete should return smart service package suggestions', async () => {
    const res = await request(app)
      .get('/api/bookings/autocomplete')
      .query({ field: 'service', query: 'Service' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
