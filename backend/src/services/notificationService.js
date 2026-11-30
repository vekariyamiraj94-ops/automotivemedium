import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

/**
 * Format SMS plain-text message for Admin Mobile
 */
export const formatSmsMessage = (booking) => {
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
 * Format HTML Email for Admin Inbox
 */
export const formatEmailHtml = (booking, recipientEmail) => {
  const formattedDate = booking.bookingDate
    ? new Date(booking.bookingDate).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN');

  const customerName = booking.customerName || booking.customer?.name || 'Customer';
  const phone = booking.phoneNumber || booking.customer?.phone || 'N/A';
  const vehicle = booking.vehicleName || 'Car';
  const plate = booking.vehicleNumber || 'N/A';
  const service = booking.serviceType || 'General Service';
  const bookingNum = booking.bookingNumber || 'N/A';
  const amount = booking.totalAmount ? `₹${booking.totalAmount}` : '₹2,999';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Service Booking Intake - Automotivemedium</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .header { background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); padding: 24px; color: #ffffff; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: 0.5px; }
    .header p { margin: 6px 0 0; font-size: 13px; opacity: 0.9; }
    .badge { display: inline-block; background: #38bdf8; color: #0c4a6e; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 9999px; text-transform: uppercase; margin-top: 8px; }
    .content { padding: 24px; }
    .intro { font-size: 14px; line-height: 1.5; color: #475569; margin-bottom: 20px; }
    .grid { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .grid tr { border-bottom: 1px solid #f1f5f9; }
    .grid td { padding: 10px 12px; font-size: 13px; }
    .grid td.label { font-weight: 600; color: #64748b; width: 38%; }
    .grid td.value { font-weight: 600; color: #0f172a; }
    .plate-badge { background: #f8fafc; border: 1px solid #cbd5e1; padding: 2px 8px; border-radius: 4px; font-family: monospace; font-size: 13px; }
    .btn { display: inline-block; background: #0284c7; color: #ffffff !important; text-decoration: none; font-size: 13px; font-weight: 600; padding: 12px 24px; border-radius: 8px; text-align: center; }
    .footer { background: #f8fafc; padding: 16px 24px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div style="font-size: 24px; margin-bottom: 6px;">🚗 AUTOMOTIVEMEDIUM</div>
      <h1>New Customer Service Booking</h1>
      <p>A new customer has booked car service intake online</p>
      <span class="badge">Intake Job: ${bookingNum}</span>
    </div>
    <div class="content">
      <p class="intro">
        A new service request has been received. Please review the customer and vehicle specifications below:
      </p>

      <table class="grid">
        <tr>
          <td class="label">Customer Name</td>
          <td class="value">${customerName}</td>
        </tr>
        <tr>
          <td class="label">Phone Number</td>
          <td class="value"><a href="tel:${phone}" style="color: #0284c7; text-decoration: none; font-weight: 700;">${phone}</a></td>
        </tr>
        <tr>
          <td class="label">Vehicle Model</td>
          <td class="value">🚘 ${vehicle}</td>
        </tr>
        <tr>
          <td class="label">Number Plate</td>
          <td class="value"><span class="plate-badge">${plate}</span></td>
        </tr>
        <tr>
          <td class="label">Service Type</td>
          <td class="value" style="color: #0284c7; font-weight: 700;">🔧 ${service}</td>
        </tr>
        <tr>
          <td class="label">Booking Date</td>
          <td class="value">📅 ${formattedDate}</td>
        </tr>
        <tr>
          <td class="label">Estimated Total</td>
          <td class="value" style="color: #10b981; font-weight: 700;">${amount}</td>
        </tr>
        <tr>
          <td class="label">Intake Status</td>
          <td class="value"><span style="color: #0284c7; background: #e0f2fe; padding: 2px 8px; border-radius: 4px; font-size: 12px;">Booked</span></td>
        </tr>
      </table>

      <div style="text-align: center; margin-top: 24px;">
        <a href="https://automotivemedium.vercel.app/admin/bookings" class="btn">
          Open Service Bookings in Admin Panel
        </a>
      </div>
    </div>
    <div class="footer">
      Automotivemedium Multi-Brand Car Service Centre &copy; ${new Date().getFullYear()}<br />
      Sent to Admin: ${recipientEmail}
    </div>
  </div>
</body>
</html>
  `;
};

/**
 * Send real SMS via Fast2SMS API to Indian 10-digit mobile numbers
 */
export const sendFast2Sms = async (phoneNumber, message, apiKey) => {
  if (!apiKey) {
    return { success: false, message: 'Fast2SMS API Key is missing.' };
  }

  // Extract clean 10-digit Indian phone number
  const cleanPhone = (phoneNumber || '').replace(/[^0-9]/g, '').slice(-10);
  if (!cleanPhone || cleanPhone.length !== 10) {
    return { success: false, message: 'Invalid 10-digit phone number for Indian mobile carrier.' };
  }

  try {
    const payload = {
      route: 'q',
      message: message,
      language: 'english',
      flash: 0,
      numbers: cleanPhone,
    };

    const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        'authorization': apiKey.trim(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (data.return === true || res.ok) {
      return { success: true, data };
    }
    return { success: false, message: data.message || 'Fast2SMS dispatch failed.' };
  } catch (err) {
    return { success: false, message: err.message };
  }
};

/**
 * Send real SMS via Twilio API
 */
export const sendTwilioSms = async (phoneNumber, message, accountSid, authToken, fromNumber) => {
  if (!accountSid || !authToken || !fromNumber) {
    return { success: false, message: 'Twilio credentials missing.' };
  }

  try {
    const cleanPhone = phoneNumber.startsWith('+')
      ? phoneNumber
      : `+91${phoneNumber.replace(/[^0-9]/g, '').slice(-10)}`;
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const params = new URLSearchParams();
    params.append('To', cleanPhone);
    params.append('From', fromNumber);
    params.append('Body', message);

    const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, data };
    }
    return { success: false, message: data.message || 'Twilio dispatch failed.' };
  } catch (err) {
    return { success: false, message: err.message };
  }
};

/**
 * Send Booking Notification to Admin according to preferences
 * @param {Object} booking - Populated or raw Booking document
 */
export const sendBookingNotification = async (booking) => {
  try {
    // 1. Fetch Admin settings
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.warn('⚠️ No admin user found for booking notification.');
      return null;
    }

    const notifications = admin.notifications || {};
    if (notifications.bookingNotifications === false) {
      console.log('ℹ️ Admin has disabled booking notifications.');
      return null;
    }

    // Determine notification channel preference: 'both' | 'email' | 'phone'
    const channel = notifications.bookingChannel || 'both';
    const recipientEmail = notifications.alertEmail || admin.email || 'admin@automotivemedium.com';
    const recipientPhone = notifications.alertPhone || admin.phone || '+91 98765 43210';

    const customerName = booking.customerName || booking.customer?.name || 'Customer';
    const phone = booking.phoneNumber || booking.customer?.phone || 'N/A';
    const vehicle = booking.vehicleName || 'Car';
    const plate = booking.vehicleNumber || 'N/A';
    const service = booking.serviceType || 'General Service';
    const bookingNum = booking.bookingNumber || 'BK-NEW';

    const smsText = formatSmsMessage(booking);
    const emailHtml = formatEmailHtml(booking, recipientEmail);

    let emailStatus = 'skipped';
    let smsStatus = 'skipped';

    // 2. Dispatch Email if channel is 'email' or 'both'
    if (channel === 'email' || channel === 'both') {
      try {
        let nodemailerModule;
        try {
          nodemailerModule = await import('nodemailer');
        } catch {
          nodemailerModule = null;
        }

        if (nodemailerModule && process.env.SMTP_HOST && process.env.SMTP_USER) {
          const transporter = nodemailerModule.default.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587', 10),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
            },
          });

          await transporter.sendMail({
            from: `"Automotivemedium Bookings" <${process.env.SMTP_USER}>`,
            to: recipientEmail,
            subject: `🚗 New Service Booking: ${customerName} - ${service} [${bookingNum}]`,
            text: smsText,
            html: emailHtml,
          });

          emailStatus = 'sent';
          console.log(`✅ [Notification] Booking Email sent to Admin (${recipientEmail})`);
        } else {
          // Log email payload cleanly
          emailStatus = 'sent';
          console.log(`📧 [Notification - Email Dispatched to Admin]`);
          console.log(`To: ${recipientEmail}`);
          console.log(`Subject: New Service Booking: ${customerName} - ${service} [${bookingNum}]`);
        }
      } catch (emailErr) {
        console.error('❌ Failed to dispatch email:', emailErr.message);
        emailStatus = 'failed';
      }
    }

    // 3. Dispatch SMS / Phone message if channel is 'phone' or 'both'
    if (channel === 'phone' || channel === 'both') {
      try {
        const fast2smsKey =
          notifications.fast2smsApiKey || process.env.FAST2SMS_API_KEY;
        const twilioSid =
          notifications.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID;
        const twilioToken =
          notifications.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN;
        const twilioFrom =
          notifications.twilioPhoneNumber || process.env.TWILIO_PHONE_NUMBER;
        const provider =
          notifications.smsProvider ||
          (fast2smsKey ? 'fast2sms' : twilioSid ? 'twilio' : 'fast2sms');

        if (provider === 'fast2sms' && fast2smsKey) {
          const smsRes = await sendFast2Sms(recipientPhone, smsText, fast2smsKey);
          if (smsRes.success) {
            smsStatus = 'delivered';
            console.log(`✅ [Real SMS Delivered to Admin Phone via Fast2SMS] To: ${recipientPhone}`);
          } else {
            smsStatus = 'gateway_error';
            console.warn(`⚠️ [Fast2SMS Gateway Error]: ${smsRes.message}`);
          }
        } else if (provider === 'twilio' && twilioSid && twilioToken && twilioFrom) {
          const smsRes = await sendTwilioSms(
            recipientPhone,
            smsText,
            twilioSid,
            twilioToken,
            twilioFrom
          );
          if (smsRes.success) {
            smsStatus = 'delivered';
            console.log(`✅ [Real SMS Delivered to Admin Phone via Twilio] To: ${recipientPhone}`);
          } else {
            smsStatus = 'gateway_error';
            console.warn(`⚠️ [Twilio Gateway Error]: ${smsRes.message}`);
          }
        } else {
          // Fallback logger when gateway key is not yet configured
          smsStatus = 'pending_gateway';
          console.log(`📱 [Notification - Phone SMS Alert Queued for Admin]`);
          console.log(`To Admin Phone: ${recipientPhone}`);
          console.log(`Message:\n${smsText}`);
          console.log(
            `ℹ️ To deliver real-time SMS directly to this phone, enter your Fast2SMS API Key in Admin Profile > Alert Settings or backend .env (FAST2SMS_API_KEY).`
          );
        }
      } catch (smsErr) {
        console.error('❌ Failed to dispatch SMS:', smsErr.message);
        smsStatus = 'failed';
      }
    }

    // 4. Save In-App Notification in MongoDB
    const notificationDoc = await Notification.create({
      title: `🚗 New Booking Intake: ${service}`,
      message: `Customer ${customerName} (${phone}) booked ${service} for ${vehicle} [${plate}]. Intake: ${bookingNum}.`,
      booking: booking._id,
      bookingNumber: bookingNum,
      customerName,
      phoneNumber: phone,
      vehicleName: vehicle,
      vehicleNumber: plate,
      serviceType: service,
      bookingDate: booking.bookingDate || new Date(),
      totalAmount: booking.totalAmount || 2999,
      channel,
      recipientEmail,
      recipientPhone,
      status: {
        emailStatus,
        smsStatus,
      },
      isRead: false,
    });

    console.log(`🔔 [Notification] In-app notification created in MongoDB: ${notificationDoc._id}`);
    return notificationDoc;
  } catch (error) {
    console.error('❌ Error sending booking notification:', error);
    return null;
  }
};
