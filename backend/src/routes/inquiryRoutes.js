import express from 'express';
import {
  createInquiry,
  getInquiries,
  getInquiryById,
  updateInquiry,
  deleteInquiry,
} from '../controllers/inquiryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public endpoint for customer to submit inquiry
router.post('/', createInquiry);

// Protected endpoints for admin to manage inquiries
router.get('/', protect, getInquiries);
router.get('/:id', protect, getInquiryById);
router.put('/:id', protect, updateInquiry);
router.delete('/:id', protect, deleteInquiry);

export default router;
