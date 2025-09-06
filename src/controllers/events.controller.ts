import { Request, Response, NextFunction } from 'express';
import { prisma } from '../index';
import { AppError } from '../middlewares/error.middleware';

// Get all events
export const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await prisma.event.findMany({
      include: {
        organizer: {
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
      results: events.length,
      data: {
        events
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get a single event
export const getEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    if (!event) {
      return next(new AppError('No event found with that ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        event
      }
    });
  } catch (error) {
    next(error);
  }
};

// Create a new event
export const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Check if user is an organizer
    if (req.user.role !== 'ORGANIZER') {
      return next(new AppError('Only organizers can create events', 403));
    }

    const { name, date, budget, latitude, longitude, location, description, status } = req.body;

    const event = await prisma.event.create({
      data: {
        name,
        date: new Date(date),
        budget: parseFloat(budget),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        location,
        description,
        status: status || 'OPEN',
        organizerId: req.user.id
      }
    });

    res.status(201).json({
      status: 'success',
      data: {
        event
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update an event
export const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { id }
    });

    if (!existingEvent) {
      return next(new AppError('No event found with that ID', 404));
    }

    // Check if user is the organizer of this event
    if (existingEvent.organizerId !== req.user.id) {
      return next(new AppError('You are not authorized to update this event', 403));
    }

    const { name, date, budget, latitude, longitude, location, description, status } = req.body;

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        name,
        date: date ? new Date(date) : undefined,
        budget: budget ? parseFloat(budget) : undefined,
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        location,
        description,
        status
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        event: updatedEvent
      }
    });
  } catch (error) {
    next(error);
  }
};

// Delete an event
export const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { id }
    });

    if (!existingEvent) {
      return next(new AppError('No event found with that ID', 404));
    }

    // Check if user is the organizer of this event
    if (existingEvent.organizerId !== req.user.id) {
      return next(new AppError('You are not authorized to delete this event', 403));
    }

    await prisma.event.delete({
      where: { id }
    });

    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (error) {
    next(error);
  }
};