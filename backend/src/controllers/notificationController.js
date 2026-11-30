import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { sendTestSms, validateIndianMobile } from '../services/smsService.js';

// @desc    Get all notifications for admin (supports unreadOnly filtering)
// @route   GET /api/notifications
// @access  Private (Admin)
export const getNotifications = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 50;
    const filter = {};

    // Filter to only show unread/active notifications when requested
    if (req.query.unreadOnly === 'true' || req.query.status === 'unread') {
      filter.isRead = false;
    }

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit);

    const unreadCount = await Notification.countDocuments({ isRead: false });

    res.json({
      success: true,
      unreadCount,
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private (Admin)
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    const unreadCount = await Notification.countDocuments({ isRead: false });

    res.json({
      success: true,
      unreadCount,
      data: notification,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private (Admin)
export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });

    res.json({
      success: true,
      message: 'All notifications marked as read',
      unreadCount: 0,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private (Admin)
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    const unreadCount = await Notification.countDocuments({ isRead: false });

    res.json({
      success: true,
      message: 'Notification deleted',
      unreadCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Test sending real SMS to Admin Phone
// @route   POST /api/notifications/test-sms
// @access  Private (Admin)
export const testSms = async (req, res) => {
  try {
    const admin = await User.findById(req.user._id);
    const phone = req.body.phone || admin?.notifications?.alertPhone || admin?.phone;

    const validation = validateIndianMobile(phone);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const result = await sendTestSms(validation.e164);
    if (result.success) {
      return res.json({
        success: true,
        message: result.message,
        provider: result.provider,
        data: result.data,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: result.message || 'SMS dispatch failed.',
        provider: result.provider,
        data: result.data,
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
