import express from 'express';
import {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
  completeBooking,
  bulkDeleteBookings,
  getBookingAutocompleteSuggestions,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Smart Autocomplete Suggestions Endpoint
router.get('/autocomplete', getBookingAutocompleteSuggestions);

router.route('/').get(getBookings).post(createBooking);

// Bulk Delete Bookings (Admin only) - defined before /:id route
router.post('/bulk-delete', protect, authorize('admin'), bulkDeleteBookings);
router.delete('/bulk-delete', protect, authorize('admin'), bulkDeleteBookings);

// Mark booking as completed & move to Service History
router.put('/:id/complete', protect, completeBooking);

router
  .route('/:id')
  .get(getBookingById)
  .put(protect, updateBooking)
  .delete(protect, authorize('admin'), deleteBooking);

export default router;
