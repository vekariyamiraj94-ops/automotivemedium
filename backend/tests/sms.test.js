import {
  validateIndianMobile,
  formatAdminBookingSms,
  triggerAdminBookingSms,
} from '../src/services/smsService.js';
import { Booking } from '../src/models/Booking.js';

describe('MSG91 & Indian SMS Gateway Integration Unit Tests', () => {
  describe('Indian Mobile Number Validation', () => {
    it('should accept valid 10-digit Indian numbers starting with 6, 7, 8, or 9', () => {
      expect(validateIndianMobile('9876543210').valid).toBe(true);
      expect(validateIndianMobile('+919876543210').valid).toBe(true);
      expect(validateIndianMobile('+91 98765 43210').valid).toBe(true);
      expect(validateIndianMobile('09876543210').valid).toBe(true);
      expect(validateIndianMobile('8980154572').e164).toBe('+918980154572');
    });

    it('should reject invalid mobile numbers', () => {
      expect(validateIndianMobile('12345').valid).toBe(false);
      expect(validateIndianMobile('5876543210').valid).toBe(false); // starts with 5
      expect(validateIndianMobile('abcdefghij').valid).toBe(false);
      expect(validateIndianMobile('').valid).toBe(false);
      expect(validateIndianMobile(null).valid).toBe(false);
    });
  });

  describe('SMS Message Content & Format', () => {
    it('should match the exact required Automotivemedium booking format', () => {
      const mockBooking = {
        customerName: 'Aarav Patel',
        phoneNumber: '9876543210',
        vehicleName: 'Hyundai Creta',
        vehicleNumber: 'GJ01AB1234',
        bookingDate: new Date('2026-11-27'),
        serviceType: 'Brake Service',
      };

      const message = formatAdminBookingSms(mockBooking);

      expect(message).toContain('New Service Booking – Automotivemedium');
      expect(message).toContain('Customer: Aarav Patel');
      expect(message).toContain('Phone: 9876543210');
      expect(message).toContain('Vehicle: Hyundai Creta');
      expect(message).toContain('Number Plate: GJ01AB1234');
      expect(message).toContain('Service: Brake Service');
      expect(message).toContain('Please check the admin dashboard for booking details.');
    });
  });

  describe('Duplicate Prevention and Toggle Controls', () => {
    it('should skip duplicate SMS dispatch if already sent', async () => {
      const mockBooking = {
        bookingNumber: 'BK-DUP-001',
        smsNotification: { sent: true },
      };

      const result = await triggerAdminBookingSms(mockBooking);
      expect(result.skipped).toBe(true);
      expect(result.reason).toContain('Duplicate prevention');
    });

    it('should skip SMS dispatch if SMS_ENABLED is false', async () => {
      const originalEnv = process.env.SMS_ENABLED;
      process.env.SMS_ENABLED = 'false';

      const mockBooking = {
        bookingNumber: 'BK-OFF-001',
        smsNotification: { sent: false },
        save: async () => true,
      };

      const result = await triggerAdminBookingSms(mockBooking);
      expect(result.skipped).toBe(true);
      expect(result.reason).toContain('SMS_ENABLED is false');

      process.env.SMS_ENABLED = originalEnv;
    });
  });
});
