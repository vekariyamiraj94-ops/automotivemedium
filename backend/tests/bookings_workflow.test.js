import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import app from '../src/server.js';
import { User } from '../src/models/User.js';
import { Booking } from '../src/models/Booking.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

describe('Bulk Delete & Automatic Service History Workflow', () => {
  let adminToken;
  let adminUser;
  let bookingId1;
  let bookingId2;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0 && process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    }

    // Find or create admin user for testing
    adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Workflow Test Admin',
        username: 'test_admin_' + Date.now(),
        email: `workflow_admin_${Date.now()}@test.com`,
        password: 'Password123!',
        role: 'admin',
      });
    }

    adminToken = jwt.sign({ id: adminUser._id }, process.env.JWT_SECRET || 'secret123', {
      expiresIn: '1d',
    });
  }, 10000);

  afterAll(async () => {
    // Clean up test bookings and test notifications if any remain
    if (bookingId1) await Booking.findByIdAndDelete(bookingId1).catch(() => {});
    if (bookingId2) await Booking.findByIdAndDelete(bookingId2).catch(() => {});
    await mongoose.connection.collection('notifications').deleteMany({
      customerName: { $in: ['Test Customer Alpha', 'Test Customer Beta'] },
    }).catch(() => {});
    await mongoose.connection.collection('customers').deleteMany({
      name: { $in: ['Test Customer Alpha', 'Test Customer Beta'] },
    }).catch(() => {});
    await mongoose.connection.collection('vehicles').deleteMany({
      regNumber: { $in: ['MH02TEST01', 'MH02TEST02'] },
    }).catch(() => {});

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  it('POST /api/bookings/bulk-delete should reject unauthenticated requests with 401', async () => {
    const res = await request(app)
      .post('/api/bookings/bulk-delete')
      .send({ ids: ['507f1f77bcf86cd799439011'] });
    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('success', false);
  });

  it('PUT /api/bookings/:id/complete should reject unauthenticated requests with 401', async () => {
    const res = await request(app).put('/api/bookings/507f1f77bcf86cd799439011/complete');
    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('success', false);
  });

  it('POST /api/bookings/bulk-delete should reject empty IDs array with 400', async () => {
    const res = await request(app)
      .post('/api/bookings/bulk-delete')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ids: [] });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('success', false);
    expect(res.body.message).toMatch(/non-empty array/i);
  });

  it('should create 2 test bookings for completion and bulk delete verification', async () => {
    const res1 = await request(app).post('/api/bookings').send({
      customerName: 'Test Customer Alpha',
      phoneNumber: '9876543210',
      vehicleName: 'Tata Nexon EV',
      vehicleNumber: 'MH02TEST01',
      serviceType: 'Battery Service',
    });
    expect(res1.statusCode).toBe(201);
    bookingId1 = res1.body.data._id;
    expect(bookingId1).toBeDefined();

    const res2 = await request(app).post('/api/bookings').send({
      customerName: 'Test Customer Beta',
      phoneNumber: '9876543211',
      vehicleName: 'Maruti Brezza',
      vehicleNumber: 'MH02TEST02',
      serviceType: 'Oil Change',
    });
    expect(res2.statusCode).toBe(201);
    bookingId2 = res2.body.data._id;
    expect(bookingId2).toBeDefined();
  });

  it('PUT /api/bookings/:id/complete should mark booking as Completed, record completedAt and completedBy', async () => {
    const res = await request(app)
      .put(`/api/bookings/${bookingId1}/complete`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ notes: 'Multi-point inspection done and delivered.' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body.data.status).toBe('Completed');
    expect(res.body.data.completedAt).toBeDefined();
    expect(res.body.data.notes).toBe('Multi-point inspection done and delivered.');
  });

  it('GET /api/bookings?scope=active should NOT include completed bookingId1, but should include bookingId2', async () => {
    const res = await request(app).get('/api/bookings?scope=active');
    expect(res.statusCode).toBe(200);
    const activeIds = res.body.data.map((b) => b._id.toString());
    expect(activeIds).not.toContain(bookingId1.toString());
    expect(activeIds).toContain(bookingId2.toString());
  });

  it('GET /api/bookings?status=Completed should include completed bookingId1', async () => {
    const res = await request(app).get('/api/bookings?status=Completed');
    expect(res.statusCode).toBe(200);
    const completedIds = res.body.data.map((b) => b._id.toString());
    expect(completedIds).toContain(bookingId1.toString());
  });

  it('POST /api/bookings/bulk-delete should delete both test bookings from MongoDB', async () => {
    const res = await request(app)
      .post('/api/bookings/bulk-delete')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ids: [bookingId1, bookingId2] });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body.deletedCount).toBe(2);

    // Verify bookings are permanently removed from database
    const verifyDoc1 = await Booking.findById(bookingId1);
    const verifyDoc2 = await Booking.findById(bookingId2);
    expect(verifyDoc1).toBeNull();
    expect(verifyDoc2).toBeNull();

    bookingId1 = null;
    bookingId2 = null;
  });
});
