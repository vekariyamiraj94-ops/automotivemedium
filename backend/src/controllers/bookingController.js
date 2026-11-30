import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Customer } from '../models/Customer.js';
import { Vehicle } from '../models/Vehicle.js';
import { Brand } from '../models/Brand.js';
import { ServiceCentre } from '../models/ServiceCentre.js';
import { ServicePackage } from '../models/ServicePackage.js';
import { InventoryPart } from '../models/InventoryPart.js';
import { sendBookingNotification } from '../services/notificationService.js';
import { triggerAdminBookingSms } from '../services/smsService.js';

// Helper to generate formatted booking number
const generateBookingNumber = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(100 + Math.random() * 900);
  return `BK-${timestamp}-${random}`;
};

// @desc    Get all bookings with pagination and filters
// @route   GET /api/bookings
export const getBookings = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const skip = (page - 1) * limit;
    const { status, serviceCentre, priority, search, scope, excludeCompleted } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    } else if (scope === 'active' || excludeCompleted === 'true') {
      query.status = { $ne: 'Completed' };
    }
    if (serviceCentre) query.serviceCentre = serviceCentre;
    if (priority) query.priority = priority;
    if (search) {
      query.$or = [
        { bookingNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { vehicleName: { $regex: search, $options: 'i' } },
        { vehicleNumber: { $regex: search, $options: 'i' } },
        { serviceType: { $regex: search, $options: 'i' } },
      ];
    }

    const [total, bookings] = await Promise.all([
      Booking.countDocuments(query),
      Booking.find(query)
        .populate('customer', 'name email phone')
        .populate({
          path: 'vehicle',
          populate: { path: 'brand', select: 'name logoUrl' },
        })
        .populate('serviceCentre', 'name city code')
        .populate('assignedMechanic', 'name role')
        .populate('serviceAdvisor', 'name role')
        .sort({ bookingDate: -1, scheduledDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    res.json({
      success: true,
      count: bookings.length,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        total,
      },
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer')
      .populate({
        path: 'vehicle',
        populate: { path: 'brand' },
      })
      .populate('serviceCentre')
      .populate('assignedMechanic', 'name role')
      .populate('serviceAdvisor', 'name role')
      .populate('servicePackages.package')
      .populate('partsUsed.part');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new booking with 6 user-friendly fields
// @route   POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    const {
      customerName,
      phoneNumber,
      vehicleName,
      vehicleNumber,
      bookingDate,
      serviceType,
    } = req.body;

    // Validate 6 required fields if submitted via the new form
    if (
      customerName !== undefined ||
      phoneNumber !== undefined ||
      vehicleName !== undefined ||
      vehicleNumber !== undefined
    ) {
      if (!customerName || !customerName.trim()) {
        return res.status(400).json({ success: false, message: 'Customer Name is required.' });
      }
      const cleanPhone = (phoneNumber || '').replace(/[^0-9]/g, '');
      if (!cleanPhone || cleanPhone.length !== 10) {
        return res.status(400).json({
          success: false,
          message: 'Phone Number must be a valid 10-digit Indian mobile number.',
        });
      }
      if (!vehicleName || !vehicleName.trim()) {
        return res.status(400).json({ success: false, message: 'Vehicle Name is required.' });
      }
      if (!vehicleNumber || !vehicleNumber.trim()) {
        return res.status(400).json({ success: false, message: 'Vehicle Number Plate is required.' });
      }
      if (!serviceType || !serviceType.trim()) {
        return res.status(400).json({ success: false, message: 'Service Type is required.' });
      }
    }

    const cleanPlate = (vehicleNumber || '').toUpperCase().trim();
    const cleanPhone = (phoneNumber || '').replace(/[^0-9]/g, '');
    const dateObj = bookingDate ? new Date(bookingDate) : new Date();

    // Auto-create/link Customer record for relational integrity
    let customerId = req.body.customer;
    if (!customerId && customerName && cleanPhone) {
      let cust = await Customer.findOne({
        $or: [{ phone: cleanPhone }, { phone: `+91 ${cleanPhone}` }],
      });
      if (!cust) {
        cust = await Customer.create({
          name: customerName.trim(),
          phone: cleanPhone,
          email: `${cleanPhone}@customer.automotivemedium.com`,
          city: 'Mumbai',
        });
      }
      customerId = cust._id;
    }

    // Auto-create/link Vehicle record
    let vehicleId = req.body.vehicle;
    if (!vehicleId && cleanPlate && customerId) {
      let veh = await Vehicle.findOne({ regNumber: cleanPlate });
      if (!veh) {
        let brand = await Brand.findOne();
        if (!brand) {
          brand = await Brand.create({
            name: 'General / Multi-Brand',
            country: 'India',
            popularModels: ['Swift', 'Creta', 'Nexon'],
          });
        }
        veh = await Vehicle.create({
          customer: customerId,
          brand: brand._id,
          model: vehicleName ? vehicleName.trim() : 'Car',
          regNumber: cleanPlate,
          year: new Date().getFullYear(),
          fuelType: 'Petrol',
        });
      }
      vehicleId = veh._id;
    }

    // Auto-link single default primary Service Centre
    let centreId = req.body.serviceCentre;
    if (!centreId) {
      let defaultCentre = await ServiceCentre.findOne({ isActive: true });
      if (!defaultCentre) {
        defaultCentre = await ServiceCentre.create({
          name: 'Automotivemedium Central Service Centre',
          code: 'SC-MAIN-01',
          city: 'Ahmedabad',
          address: 'Near Iskcon Cross Roads, SG Highway, Ahmedabad, Gujarat',
          phone: '+91 98200 11223',
          email: 'workshop@automotivemedium.com',
          capacityBays: 20,
          activeMechanics: 15,
          isActive: true,
        });
      }
      centreId = defaultCentre._id;
    }

    // Determine base price from service package if matching
    let calculatedAmount = req.body.totalAmount;
    if (!calculatedAmount && serviceType) {
      const pkg = await ServicePackage.findOne({
        name: { $regex: new RegExp(`^${serviceType.trim()}$`, 'i') },
      });
      calculatedAmount = pkg?.basePrice || 2999;
    }
    if (!calculatedAmount) calculatedAmount = 2999;

    const bookingData = {
      ...req.body,
      bookingNumber: req.body.bookingNumber || generateBookingNumber(),
      customer: customerId || null,
      vehicle: vehicleId || null,
      serviceCentre: centreId || null,
      customerName: customerName ? customerName.trim() : '',
      phoneNumber: cleanPhone || (phoneNumber || '').trim(),
      vehicleName: vehicleName ? vehicleName.trim() : '',
      vehicleNumber: cleanPlate,
      bookingDate: dateObj,
      scheduledDate: dateObj,
      serviceType: serviceType ? serviceType.trim() : 'General Service',
      totalAmount: calculatedAmount,
      labourCost: req.body.labourCost || calculatedAmount,
      status: req.body.status || 'Booked',
      priority: req.body.priority || 'Medium',
    };

    const booking = await Booking.create(bookingData);

    // Decrement inventory stock if parts were specified
    if (req.body.partsUsed && req.body.partsUsed.length > 0) {
      for (const p of req.body.partsUsed) {
        if (p.part) {
          await InventoryPart.findByIdAndUpdate(p.part, {
            $inc: { stockQuantity: -p.quantity },
          });
        }
      }
    }

    const populated = await Booking.findById(booking._id)
      .populate('customer')
      .populate({
        path: 'vehicle',
        populate: { path: 'brand' },
      })
      .populate('serviceCentre');

    // Dispatch instant notification to Admin (SMS & Email according to preferences)
    try {
      await sendBookingNotification(populated || booking);
    } catch (notifErr) {
      console.error('Non-blocking notification dispatch error:', notifErr.message);
    }

    // Trigger real MSG91 / Twilio SMS to Admin mobile
    try {
      await triggerAdminBookingSms(populated || booking);
    } catch (smsErr) {
      console.error('Non-blocking SMS trigger error:', smsErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Service booking created successfully!',
      data: populated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update booking / advance workflow status
// @route   PUT /api/bookings/:id
export const updateBooking = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.status === 'Completed' && !updateData.completedAt) {
      updateData.completedAt = new Date();
      if (req.user && req.user._id && !updateData.completedBy) {
        updateData.completedBy = req.user._id;
      }
    }

    const booking = await Booking.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('customer')
      .populate({
        path: 'vehicle',
        populate: { path: 'brand' },
      })
      .populate('serviceCentre');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, message: 'Booking updated successfully', data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark booking as Completed and record completion metadata
// @route   PUT /api/bookings/:id/complete
export const completeBooking = async (req, res) => {
  try {
    const { id } = req.params;
    let booking = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      booking = await Booking.findById(id);
    }
    if (!booking) {
      booking = await Booking.findOne({ bookingNumber: id });
    }
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'This booking is already marked as Completed.',
      });
    }

    booking.status = 'Completed';
    booking.completedAt = new Date();
    if (req.user && req.user._id) {
      booking.completedBy = req.user._id;
    }
    if (req.body.notes) {
      booking.notes = req.body.notes;
    }
    if (req.body.customerFeedbackRating) {
      booking.customerFeedbackRating = req.body.customerFeedbackRating;
    }

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('customer')
      .populate({
        path: 'vehicle',
        populate: { path: 'brand' },
      })
      .populate('serviceCentre')
      .populate('completedBy', 'name email role');

    res.json({
      success: true,
      message: `Booking #${booking.bookingNumber} marked as Completed and moved to Service History.`,
      data: populated || booking,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk delete multiple bookings
// @route   POST /api/bookings/bulk-delete
export const bulkDeleteBookings = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a non-empty array of booking IDs to delete.',
      });
    }

    // Support both MongoDB ObjectIds and bookingNumbers
    const validObjectIds = ids.filter((id) => typeof id === 'string' && mongoose.Types.ObjectId.isValid(id));
    const otherIds = ids.filter((id) => typeof id === 'string' && !mongoose.Types.ObjectId.isValid(id) && id.trim().length > 0);

    const filterConditions = [];
    if (validObjectIds.length > 0) {
      filterConditions.push({ _id: { $in: validObjectIds } });
    }
    if (otherIds.length > 0) {
      filterConditions.push({ bookingNumber: { $in: otherIds } });
    }

    if (filterConditions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid booking IDs provided.',
      });
    }

    const filter = filterConditions.length === 1 ? filterConditions[0] : { $or: filterConditions };
    const result = await Booking.deleteMany(filter);

    res.json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} booking(s).`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete booking
// @route   DELETE /api/bookings/:id
export const deleteBooking = async (req, res) => {
  try {
    let booking = null;
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      booking = await Booking.findByIdAndDelete(req.params.id);
    }
    if (!booking) {
      booking = await Booking.findOneAndDelete({ bookingNumber: req.params.id });
    }
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, message: 'Booking removed successfully', data: { id: booking._id, bookingNumber: booking.bookingNumber } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Smart Autocomplete Suggestions for Booking Form
 * @route  GET /api/bookings/autocomplete
 * @query  field: 'customer' | 'phone' | 'vehicle' | 'plate' | 'service'
 *         query: string (search keyword)
 *         customerId: optional customer ID to filter vehicles
 */
export const getBookingAutocompleteSuggestions = async (req, res) => {
  try {
    const { field, query = '', customerId = '' } = req.query;
    const cleanQuery = query.trim();

    if (!cleanQuery && field !== 'service') {
      return res.json({ success: true, count: 0, data: [] });
    }

    const regex = new RegExp(cleanQuery.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i');

    // 1. Customer Name Autocomplete - ONLY matching customer names
    if (field === 'customer') {
      const [custMatches, bookingMatches] = await Promise.all([
        Customer.find({ name: regex }).select('name').limit(15).lean(),
        Booking.find({ customerName: regex }).distinct('customerName'),
      ]);

      const set = new Set();
      const results = [];
      for (const c of custMatches) {
        if (c.name && !set.has(c.name.toLowerCase().trim())) {
          set.add(c.name.toLowerCase().trim());
          results.push({ value: c.name.trim() });
        }
      }
      for (const name of bookingMatches) {
        if (name && !set.has(name.toLowerCase().trim())) {
          set.add(name.toLowerCase().trim());
          results.push({ value: name.trim() });
        }
      }

      return res.json({ success: true, count: results.length, data: results.slice(0, 10) });
    }

    // 2. Phone Number Autocomplete - ONLY matching phone numbers
    if (field === 'phone') {
      const cleanPhoneDigits = cleanQuery.replace(/[^0-9]/g, '');
      const phoneRegex = new RegExp(cleanPhoneDigits || cleanQuery, 'i');

      const [custMatches, bookingMatches] = await Promise.all([
        Customer.find({ phone: phoneRegex }).select('phone').limit(15).lean(),
        Booking.find({ phoneNumber: phoneRegex }).distinct('phoneNumber'),
      ]);

      const set = new Set();
      const results = [];
      for (const c of custMatches) {
        const p = (c.phone || '').trim();
        if (p && !set.has(p)) {
          set.add(p);
          results.push({ value: p });
        }
      }
      for (const phone of bookingMatches) {
        const p = (phone || '').trim();
        if (p && !set.has(p)) {
          set.add(p);
          results.push({ value: p });
        }
      }

      return res.json({ success: true, count: results.length, data: results.slice(0, 10) });
    }

    // 3. Vehicle Name Autocomplete - ONLY matching vehicle names
    if (field === 'vehicle') {
      const [vehMatches, brandMatches, bookingMatches] = await Promise.all([
        Vehicle.find({ model: regex }).select('model').limit(15).lean(),
        Brand.find({ popularModels: regex }).select('name popularModels').lean(),
        Booking.find({ vehicleName: regex }).distinct('vehicleName'),
      ]);

      const set = new Set();
      const results = [];

      for (const v of vehMatches) {
        const m = (v.model || '').trim();
        if (m && !set.has(m.toLowerCase())) {
          set.add(m.toLowerCase());
          results.push({ value: m });
        }
      }

      for (const b of brandMatches) {
        for (const m of (b.popularModels || [])) {
          const trimmed = (m || '').trim();
          if (trimmed && regex.test(trimmed) && !set.has(trimmed.toLowerCase())) {
            set.add(trimmed.toLowerCase());
            results.push({ value: trimmed });
          }
        }
      }

      for (const name of bookingMatches) {
        const m = (name || '').trim();
        if (m && !set.has(m.toLowerCase())) {
          set.add(m.toLowerCase());
          results.push({ value: m });
        }
      }

      return res.json({ success: true, count: results.length, data: results.slice(0, 10) });
    }

    // 4. Vehicle Number Plate Autocomplete - ONLY matching registration number plates
    if (field === 'plate') {
      const cleanPlate = cleanQuery.toUpperCase().replace(/\s+/g, '');
      const plateRegex = new RegExp(cleanPlate, 'i');

      const [vehMatches, bookingMatches] = await Promise.all([
        Vehicle.find({ regNumber: plateRegex }).select('regNumber').limit(15).lean(),
        Booking.find({ vehicleNumber: plateRegex }).distinct('vehicleNumber'),
      ]);

      const set = new Set();
      const results = [];

      for (const v of vehMatches) {
        const plate = (v.regNumber || '').toUpperCase().trim();
        if (plate && !set.has(plate)) {
          set.add(plate);
          results.push({ value: plate });
        }
      }

      for (const plate of bookingMatches) {
        const p = (plate || '').toUpperCase().trim();
        if (p && !set.has(p)) {
          set.add(p);
          results.push({ value: p });
        }
      }

      return res.json({ success: true, count: results.length, data: results.slice(0, 10) });
    }

    // 5. Service Type Autocomplete - ONLY matching active service names
    if (field === 'service') {
      const packages = await ServicePackage.find({
        isActive: true,
        ...(cleanQuery ? { name: regex } : {}),
      })
        .select('name')
        .sort({ name: 1 })
        .limit(10)
        .lean();

      const standardServices = [
        'General Service',
        'Engine Repair',
        'AC Service',
        'Brake Service',
        'Oil Change',
        'Wheel Alignment',
        'Car Washing',
        'Denting & Painting',
        'Battery Service',
        'Other Services',
      ];

      const set = new Set();
      const results = [];

      for (const p of packages) {
        const name = (p.name || '').trim();
        if (name && !set.has(name.toLowerCase())) {
          set.add(name.toLowerCase());
          results.push({ value: name });
        }
      }

      for (const s of standardServices) {
        const name = s.trim();
        if ((!cleanQuery || regex.test(name)) && !set.has(name.toLowerCase())) {
          set.add(name.toLowerCase());
          results.push({ value: name });
        }
      }

      return res.json({ success: true, count: results.length, data: results.slice(0, 10) });
    }

    return res.status(400).json({ success: false, message: 'Invalid autocomplete field requested' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
