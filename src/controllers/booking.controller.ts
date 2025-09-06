import { Request, Response, NextFunction } from 'express';
import { prisma } from '../index';
import { AppError } from '../middlewares/error.middleware';

// Create a new booking (organizer requests DJ)
export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { eventId, djId } = req.body;
    const organizerId = req.user.id;

    // Check if the user is an organizer
    if (req.user.role !== 'ORGANIZER') {
      return next(new AppError('Only organizers can create bookings', 403));
    }

    // Check if the event exists and belongs to the organizer
    const event = await prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      return next(new AppError('Event not found', 404));
    }

    if (event.organizerId !== organizerId) {
      return next(new AppError('You can only create bookings for your own events', 403));
    }

    // Check if the event is already booked
    if (event.status !== 'OPEN') {
      return next(new AppError('This event is not available for booking', 400));
    }

    // Check if the DJ exists
    const dj = await prisma.user.findUnique({
      where: { id: djId }
    });

    if (!dj) {
      return next(new AppError('DJ not found', 404));
    }

    if (dj.role !== 'DJ') {
      return next(new AppError('The selected user is not a DJ', 400));
    }

    // Check if a booking already exists for this event and DJ
    const existingBooking = await prisma.booking.findFirst({
      where: {
        eventId,
        djId
      }
    });

    if (existingBooking) {
      return next(new AppError('A booking already exists for this event and DJ', 400));
    }

    // Create the booking
    const booking = await prisma.booking.create({
      data: {
        eventId,
        djId,
        status: 'PENDING'
      },
      include: {
        event: true,
        dj: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.status(201).json({
      status: 'success',
      data: {
        booking
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update booking status (DJ accepts/rejects)
export const updateBookingStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.id;

    // Validate status
    const validStatuses = ['ACCEPTED', 'REJECTED', 'CONFIRMED', 'COMPLETED'];
    if (!validStatuses.includes(status)) {
      return next(new AppError(`Status must be one of: ${validStatuses.join(', ')}`, 400));
    }

    // Get the booking
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        event: true,
        dj: true
      }
    });

    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // Check permissions based on status and user role
    if (['ACCEPTED', 'REJECTED'].includes(status)) {
      // Only the DJ can accept or reject
      if (req.user.role !== 'DJ' || booking.djId !== userId) {
        return next(new AppError('Only the requested DJ can accept or reject bookings', 403));
      }
    } else if (['CONFIRMED', 'COMPLETED'].includes(status)) {
      // Only the organizer can confirm or mark as completed
      if (req.user.role !== 'ORGANIZER' || booking.event.organizerId !== userId) {
        return next(new AppError('Only the event organizer can confirm or complete bookings', 403));
      }

      // Can only confirm if the booking is already accepted
      if (status === 'CONFIRMED' && booking.status !== 'ACCEPTED') {
        return next(new AppError('Booking must be accepted before it can be confirmed', 400));
      }

      // Can only complete if the booking is already confirmed
      if (status === 'COMPLETED' && booking.status !== 'CONFIRMED') {
        return next(new AppError('Booking must be confirmed before it can be completed', 400));
      }
    }

    // Update the booking status
    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: { status },
      include: {
        event: true,
        dj: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    // If booking is accepted, update the event status to BOOKED
    if (status === 'ACCEPTED') {
      await prisma.event.update({
        where: { id: booking.eventId },
        data: { status: 'BOOKED' }
      });
    }

    // If booking is completed, update the event status to COMPLETED
    if (status === 'COMPLETED') {
      await prisma.event.update({
        where: { id: booking.eventId },
        data: { status: 'COMPLETED' }
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        booking: updatedBooking
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get bookings by DJ ID
export const getBookingsByDj = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { dj_id } = req.query;
    
    // If no DJ ID is provided, return an error
    if (!dj_id) {
      return next(new AppError('DJ ID is required', 400));
    }

    // Check if the user is authorized to view these bookings
    // DJs can only view their own bookings
    if (req.user.role === 'DJ' && req.user.id !== dj_id) {
      return next(new AppError('You can only view your own bookings', 403));
    }

    const bookings = await prisma.booking.findMany({
      where: {
        djId: dj_id as string
      },
      include: {
        event: true,
        dj: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.status(200).json({
      status: 'success',
      results: bookings.length,
      data: {
        bookings
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get bookings by event ID
export const getBookingsByEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { event_id } = req.query;
    
    // If no event ID is provided, return an error
    if (!event_id) {
      return next(new AppError('Event ID is required', 400));
    }

    // Get the event to check ownership
    const event = await prisma.event.findUnique({
      where: { id: event_id as string }
    });

    if (!event) {
      return next(new AppError('Event not found', 404));
    }

    // Check if the user is authorized to view these bookings
    // Organizers can only view bookings for their own events
    if (req.user.role === 'ORGANIZER' && event.organizerId !== req.user.id) {
      return next(new AppError('You can only view bookings for your own events', 403));
    }

    const bookings = await prisma.booking.findMany({
      where: {
        eventId: event_id as string
      },
      include: {
        event: true,
        dj: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.status(200).json({
      status: 'success',
      results: bookings.length,
      data: {
        bookings
      }
    });
  } catch (error) {
    next(error);
  }
};