import { User } from '../models/User.js';

/**
 * Validate 10-digit Indian mobile number
 * Supports formats: +919876543210, 919876543210, 9876543210, 09876543210
 */
export const validateIndianMobile = (phone) => {
  if (!phone || typeof phone !== 'string') {
    return { valid: false, message: 'Mobile number is required.' };
  }
  const cleaned = phone.replace(/[^0-9]/g, '');
  let digits = cleaned;
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    digits = cleaned.slice(2);
  } else if (cleaned.length === 11 && cleaned.startsWith('0')) {
    digits = cleaned.slice(1);
  }

  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      message: 'Mobile number must be a valid 10-digit Indian number starting with 6, 7, 8, or 9.',
    };
  }

  return {
    valid: true,
    digits,
    e164: `+91${digits}`,
    msg91Format: `91${digits}`,
  };
};

/**
 * Formats the exact SMS message according to Automotivemedium requirements:
 *
 * New Service Booking – Automotivemedium
 *
 * Customer: [Customer Name]
 * Phone: [Customer Phone]
 * Vehicle: [Vehicle Name]
 * Number Plate: [Number Plate]
 * Date: [Booking Date]
 * Service: [Service Type]
 *
 * Please check the admin dashboard for booking details.
 */
export const formatAdminBookingSms = (booking) => {
  const customerName = booking.customerName || booking.customer?.name || 'Customer';
  const customerPhone = booking.phoneNumber || booking.customer?.phone || 'N/A';
  const vehicleName = booking.vehicleName || 'Car';
  const numberPlate = booking.vehicleNumber || 'N/A';
  const bookingDate = booking.bookingDate
    ? new Date(booking.bookingDate).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN');
  const serviceType = booking.serviceType || 'General Service';

  return `New Service Booking – Automotivemedium\n\nCustomer: ${customerName}\nPhone: ${customerPhone}\nVehicle: ${vehicleName}\nNumber Plate: ${numberPlate}\nDate: ${bookingDate}\nService: ${serviceType}\n\nPlease check the admin dashboard for booking details.`;
};

/**
 * Dispatch SMS via MSG91 API (Preferred Indian SMS Provider)
 * Supports both MSG91 Flow API (v5) and MSG91 SMS API
 */
export const sendMsg91Sms = async ({ recipientPhone, message, booking }) => {
  const authKey = process.env.MSG91_AUTH_KEY;
  if (!authKey) {
    return {
      success: false,
      error: 'MSG91_AUTH_KEY is not configured in backend environment variables.',
    };
  }

  const validation = validateIndianMobile(recipientPhone);
  if (!validation.valid) {
    return { success: false, error: validation.message };
  }

  const senderId = process.env.MSG91_SENDER_ID || 'AUTOMD';
  const templateId = process.env.MSG91_TEMPLATE_ID;

  try {
    // 1. If MSG91_TEMPLATE_ID is provided, use MSG91 Flow API (Official v5 recommended for DLT)
    if (templateId) {
      const customerName = booking?.customerName || 'Customer';
      const customerPhone = booking?.phoneNumber || 'N/A';
      const vehicleName = booking?.vehicleName || 'Car';
      const numberPlate = booking?.vehicleNumber || 'N/A';
      const bookingDate = booking?.bookingDate
        ? new Date(booking.bookingDate).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : new Date().toLocaleDateString('en-IN');
      const serviceType = booking?.serviceType || 'General Service';

      const flowPayload = {
        template_id: templateId,
        short_url: '0',
        sender: senderId,
        recipients: [
          {
            mobiles: validation.msg91Format,
            customer_name: customerName,
            customer_phone: customerPhone,
            vehicle_name: vehicleName,
            number_plate: numberPlate,
            booking_date: bookingDate,
            service_type: serviceType,
            message: message,
          },
        ],
      };

      const res = await fetch('https://control.msg91.com/api/v5/flow/', {
        method: 'POST',
        headers: {
          authkey: authKey.trim(),
          'content-type': 'application/json',
        },
        body: JSON.stringify(flowPayload),
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && (data.type === 'success' || data.status === 'success' || !data.type)) {
        return {
          success: true,
          provider: 'msg91',
          method: 'flow',
          messageId: data.message || data.request_id || 'msg91-flow-ok',
          status: 'accepted',
          raw: data,
        };
      }

      return {
        success: false,
        provider: 'msg91',
        error: data.message || `MSG91 Flow API responded with status ${res.status}`,
        raw: data,
      };
    }

    // 2. Direct Send SMS API (v2 / Classic Transactional)
    const smsPayload = {
      sender: senderId,
      route: '4', // Transactional route
      country: '91',
      sms: [
        {
          message: message,
          to: [validation.digits],
        },
      ],
    };

    const res = await fetch('https://api.msg91.com/api/v2/sendsms', {
      method: 'POST',
      headers: {
        authkey: authKey.trim(),
        'content-type': 'application/json',
      },
      body: JSON.stringify(smsPayload),
      signal: AbortSignal.timeout(10000),
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && (data.type === 'success' || data.status === 'success')) {
      return {
        success: true,
        provider: 'msg91',
        method: 'sendsms',
        messageId: data.message || data.request_id || 'msg91-sms-ok',
        status: 'accepted',
        raw: data,
      };
    }

    return {
      success: false,
      provider: 'msg91',
      error: data.message || `MSG91 SMS API responded with HTTP ${res.status}`,
      raw: data,
    };
  } catch (err) {
    return {
      success: false,
      provider: 'msg91',
      error: err.name === 'TimeoutError' ? 'MSG91 API request timed out (10s)' : err.message,
    };
  }
};

/**
 * Dispatch SMS via Twilio API (Fallback SMS Provider)
 */
export const sendTwilioSms = async ({ recipientPhone, message }) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    return {
      success: false,
      error: 'Twilio credentials (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER) are not configured.',
    };
  }

  const validation = validateIndianMobile(recipientPhone);
  if (!validation.valid) {
    return { success: false, error: validation.message };
  }

  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const params = new URLSearchParams();
    params.append('To', validation.e164);
    params.append('From', fromNumber);
    params.append('Body', message);

    const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
      signal: AbortSignal.timeout(10000),
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && data.sid) {
      return {
        success: true,
        provider: 'twilio',
        messageId: data.sid,
        status: data.status || 'accepted',
        raw: data,
      };
    }

    return {
      success: false,
      provider: 'twilio',
      error: data.message || `Twilio responded with status ${res.status}`,
      raw: data,
    };
  } catch (err) {
    return {
      success: false,
      provider: 'twilio',
      error: err.name === 'TimeoutError' ? 'Twilio API request timed out (10s)' : err.message,
    };
  }
};

/**
 * Main trigger function: Send real SMS to Admin on new booking
 *
 * Rules:
 * 1. Checks SMS_ENABLED environment variable & Admin notification settings.
 * 2. Avoids duplicate SMS for the same booking.
 * 3. Uses MSG91 as preferred provider, Twilio as fallback.
 * 4. Updates booking record with delivery status.
 * 5. Does not block or throw exceptions to disrupt customer booking flow.
 */
export const triggerAdminBookingSms = async (booking) => {
  if (!booking) return { success: false, error: 'No booking data provided' };

  try {
    // 1. Prevent duplicate SMS for the same booking
    if (booking.smsNotification?.sent === true) {
      console.log(`ℹ️ [SMS] Duplicate prevention: SMS already sent for booking ${booking.bookingNumber}.`);
      return {
        success: true,
        skipped: true,
        reason: 'Duplicate prevention: SMS already sent for this booking',
      };
    }

    // 2. Check if SMS is globally enabled via environment variable
    const envSmsEnabled = process.env.SMS_ENABLED !== 'false';
    if (!envSmsEnabled) {
      console.log('ℹ️ [SMS] SMS notifications are disabled via SMS_ENABLED=false environment variable.');
      booking.smsNotification = {
        sent: false,
        status: 'disabled',
        error: 'Disabled by SMS_ENABLED=false environment variable',
        timestamp: new Date(),
      };
      await booking.save().catch(() => {});
      return { success: false, skipped: true, reason: 'SMS_ENABLED is false' };
    }

    // 3. Fetch Admin user and settings
    const admin = await User.findOne({ role: 'admin' });
    const adminNotifications = admin?.notifications || {};

    if (adminNotifications.bookingNotifications === false) {
      console.log('ℹ️ [SMS] Admin has disabled booking SMS notifications in account settings.');
      booking.smsNotification = {
        sent: false,
        status: 'disabled',
        error: 'Disabled by Admin account settings',
        timestamp: new Date(),
      };
      await booking.save().catch(() => {});
      return { success: false, skipped: true, reason: 'Disabled by Admin settings' };
    }

    // 4. Resolve recipient Admin Phone Number
    const rawPhone =
      adminNotifications.alertPhone ||
      process.env.ADMIN_NOTIFICATION_PHONE ||
      admin?.phone;

    const validation = validateIndianMobile(rawPhone);
    if (!validation.valid) {
      const err = `Admin mobile number is invalid or not configured: "${rawPhone}". Set ADMIN_NOTIFICATION_PHONE in .env or Admin Profile.`;
      console.warn(`⚠️ [SMS] ${err}`);
      booking.smsNotification = {
        sent: false,
        status: 'failed',
        error: err,
        timestamp: new Date(),
      };
      await booking.save().catch(() => {});
      return { success: false, error: err };
    }

    const recipientPhone = validation.e164;
    const smsMessage = formatAdminBookingSms(booking);

    console.log(`📲 [SMS Dispatch] Initiating SMS to Admin (${recipientPhone}) for booking ${booking.bookingNumber}...`);

    let dispatchResult = null;

    // 5. Try MSG91 first (Preferred Indian Provider)
    if (process.env.MSG91_AUTH_KEY) {
      dispatchResult = await sendMsg91Sms({
        recipientPhone,
        message: smsMessage,
        booking,
      });
    }

    // 6. If MSG91 is not configured or failed, try Twilio fallback
    if ((!dispatchResult || !dispatchResult.success) && process.env.TWILIO_ACCOUNT_SID) {
      console.log('ℹ️ [SMS] MSG91 not configured or failed, attempting Twilio fallback...');
      dispatchResult = await sendTwilioSms({
        recipientPhone,
        message: smsMessage,
      });
    }

    // 7. If no provider is configured at all
    if (!dispatchResult) {
      const err =
        'No SMS provider configured. Please set MSG91_AUTH_KEY, MSG91_SENDER_ID and MSG91_TEMPLATE_ID (or Twilio credentials) in backend environment variables.';
      console.warn(`⚠️ [SMS] ${err}`);
      booking.smsNotification = {
        sent: false,
        status: 'unconfigured',
        recipient: recipientPhone,
        error: err,
        timestamp: new Date(),
      };
      await booking.save().catch(() => {});
      return { success: false, error: err };
    }

    // 8. Update Booking in MongoDB with provider delivery status
    booking.smsNotification = {
      sent: dispatchResult.success,
      provider: dispatchResult.provider,
      messageId: dispatchResult.messageId || null,
      status: dispatchResult.success ? dispatchResult.status || 'accepted' : 'failed',
      recipient: recipientPhone,
      sentAt: dispatchResult.success ? new Date() : null,
      error: dispatchResult.success ? null : dispatchResult.error,
      retryCount: (booking.smsNotification?.retryCount || 0) + (dispatchResult.success ? 0 : 1),
    };

    await booking.save().catch((saveErr) => {
      console.error('Error saving SMS status to booking:', saveErr.message);
    });

    if (dispatchResult.success) {
      console.log(`✅ [SMS Success] SMS accepted by ${dispatchResult.provider.toUpperCase()} (ID: ${dispatchResult.messageId}) for Admin ${recipientPhone}`);
    } else {
      console.error(`❌ [SMS Failed] Provider ${dispatchResult.provider} returned error:`, dispatchResult.error);
    }

    return dispatchResult;
  } catch (error) {
    console.error('❌ [SMS Error] Unexpected error in triggerAdminBookingSms:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send Test SMS from Admin Settings
 */
export const sendTestSms = async (phone) => {
  const validation = validateIndianMobile(phone);
  if (!validation.valid) {
    return { success: false, message: validation.message };
  }

  const testBooking = {
    customerName: 'Test Customer',
    phoneNumber: '9876543210',
    vehicleName: 'Swift VXI',
    vehicleNumber: 'GJ01AB1234',
    bookingDate: new Date(),
    serviceType: 'General Service',
    bookingNumber: 'BK-TEST-001',
  };

  const testMessage = formatAdminBookingSms(testBooking);

  if (process.env.MSG91_AUTH_KEY) {
    const result = await sendMsg91Sms({
      recipientPhone: validation.e164,
      message: testMessage,
      booking: testBooking,
    });
    if (result.success) {
      return {
        success: true,
        provider: 'MSG91',
        message: `Test SMS accepted by MSG91 (Request ID: ${result.messageId}). Should reach ${validation.e164} shortly.`,
        data: result,
      };
    }
    return {
      success: false,
      provider: 'MSG91',
      message: `MSG91 Error: ${result.error}`,
      data: result,
    };
  }

  if (process.env.TWILIO_ACCOUNT_SID) {
    const result = await sendTwilioSms({
      recipientPhone: validation.e164,
      message: testMessage,
    });
    if (result.success) {
      return {
        success: true,
        provider: 'Twilio',
        message: `Test SMS dispatched via Twilio (SID: ${result.messageId}) to ${validation.e164}.`,
        data: result,
      };
    }
    return {
      success: false,
      provider: 'Twilio',
      message: `Twilio Error: ${result.error}`,
      data: result,
    };
  }

  return {
    success: false,
    message:
      'No SMS gateway configured. Please set MSG91_AUTH_KEY in backend environment variables (.env).',
  };
};
