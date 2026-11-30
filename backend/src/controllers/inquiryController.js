import { Inquiry } from '../models/Inquiry.js';
import { Notification } from '../models/Notification.js';

// @desc    Submit new customer inquiry (Public)
// @route   POST /api/inquiries
// @access  Public
export const createInquiry = async (req, res) => {
  try {
    const { name, phone, email, message, serviceCentre, serviceCentreName } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide your name.' });
    }

    if (!phone || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a contact phone number.' });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter your inquiry or question.' });
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ success: false, message: 'Please provide a valid 10-digit phone number.' });
    }

    const inquiry = await Inquiry.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email ? email.trim() : '',
      serviceCentre: serviceCentre || null,
      serviceCentreName: serviceCentreName ? serviceCentreName.trim() : '',
      message: message.trim(),
      status: 'New',
    });

    // Create an in-app notification for the Admin Panel
    try {
      await Notification.create({
        title: `💬 New Customer Inquiry: ${inquiry.name}`,
        message: `${inquiry.name} (${inquiry.phone}) sent an inquiry: "${inquiry.message.substring(0, 80)}${inquiry.message.length > 80 ? '...' : ''}"`,
        customerName: inquiry.name,
        phoneNumber: inquiry.phone,
        recipientEmail: inquiry.email || '',
        channel: 'in-app',
        status: {
          emailStatus: 'skipped',
          smsStatus: 'skipped',
        },
        isRead: false,
      });
    } catch (notifErr) {
      console.warn('Non-blocking inquiry notification creation error:', notifErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been submitted successfully! Our service advisor will contact you shortly.',
      data: inquiry,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all inquiries with filtering & searching (Admin only)
// @route   GET /api/inquiries
// @access  Private (Admin)
export const getInquiries = async (req, res) => {
  try {
    const { status, search, limit = 100, page = 1 } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { phone: regex },
        { email: regex },
        { message: regex },
        { serviceCentreName: regex },
      ];
    }

    const parsedLimit = Math.min(parseInt(limit, 10) || 100, 200);
    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const skip = (parsedPage - 1) * parsedLimit;

    const [inquiries, total, newCount, contactedCount, inProgressCount, resolvedCount] = await Promise.all([
      Inquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit)
        .populate('serviceCentre', 'name city phone'),
      Inquiry.countDocuments(filter),
      Inquiry.countDocuments({ status: 'New' }),
      Inquiry.countDocuments({ status: 'Contacted' }),
      Inquiry.countDocuments({ status: 'In Progress' }),
      Inquiry.countDocuments({ status: 'Resolved' }),
    ]);

    res.json({
      success: true,
      data: inquiries,
      pagination: {
        total,
        page: parsedPage,
        pages: Math.ceil(total / parsedLimit) || 1,
      },
      stats: {
        total: await Inquiry.countDocuments(),
        new: newCount,
        contacted: contactedCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single inquiry details (Admin only)
// @route   GET /api/inquiries/:id
// @access  Private (Admin)
export const getInquiryById = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id).populate('serviceCentre', 'name city phone');
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    // Mark as read when opened
    if (!inquiry.isRead) {
      inquiry.isRead = true;
      await inquiry.save();
    }

    res.json({ success: true, data: inquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update inquiry status & admin notes (Admin only)
// @route   PUT /api/inquiries/:id
// @access  Private (Admin)
export const updateInquiry = async (req, res) => {
  try {
    const { status, notes, isRead } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    if (status) {
      inquiry.status = status;
      if (status === 'Contacted' || status === 'Resolved') {
        inquiry.respondedAt = new Date();
      }
    }

    if (notes !== undefined) {
      inquiry.notes = notes;
    }

    if (isRead !== undefined) {
      inquiry.isRead = isRead;
    }

    await inquiry.save();

    res.json({
      success: true,
      message: 'Inquiry updated successfully!',
      data: inquiry,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete inquiry (Admin only)
// @route   DELETE /api/inquiries/:id
// @access  Private (Admin)
export const deleteInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    res.json({
      success: true,
      message: 'Inquiry deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
