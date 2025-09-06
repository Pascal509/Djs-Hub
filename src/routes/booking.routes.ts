import { Router } from 'express';
import {
  createBooking,
  updateBookingStatus,
  getBookingsByDj,
  getBookingsByEvent
} from '../controllers/booking.controller';
import { protect } from '../middlewares/auth.middleware';
import { validateBookingCreation, validateBookingStatusUpdate } from '../middlewares/booking-validation.middleware';

const router = Router();

// All routes are protected - only authenticated users can access
router.use(protect);

// POST /bookings - Organizer requests DJ
router.post('/', validateBookingCreation, createBooking); // Role check is in the controller

// PUT /bookings/:id - DJ accepts/rejects or Organizer confirms/completes
router.put('/:id', validateBookingStatusUpdate, updateBookingStatus); // Role check is in the controller

// GET /bookings - Get bookings by DJ ID or event ID
router.get('/', (req, res, next) => {
  if (req.query.dj_id) {
    return getBookingsByDj(req, res, next);
  } else if (req.query.event_id) {
    return getBookingsByEvent(req, res, next);
  } else {
    return res.status(400).json({
      status: 'error',
      message: 'Either dj_id or event_id query parameter is required'
    });
  }
}); // Role check is in the controller

export default router;