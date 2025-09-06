import { Router } from 'express';
import { getAllEvents, getEvent, createEvent, updateEvent, deleteEvent } from '../controllers/events.controller';
import { protect } from '../middlewares/auth.middleware';
import { validateEventData } from '../middlewares/event-validation.middleware';

const router = Router();

// Public routes
router.get('/', getAllEvents);
router.get('/:id', getEvent);

// Protected routes - only authenticated users can access
router.post('/', protect, validateEventData, createEvent); // Only organizers can create events (checked in controller)
router.patch('/:id', protect, validateEventData, updateEvent); // Only the event organizer can update (checked in controller)
router.delete('/:id', protect, deleteEvent); // Only the event organizer can delete (checked in controller)

export default router;