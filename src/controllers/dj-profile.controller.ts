import { Request, Response, NextFunction } from 'express';
import { prisma } from '../index';
import { AppError } from '../middlewares/error.middleware';

// Get all DJ profiles
export const getAllDjProfiles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const djProfiles = await prisma.djProfile.findMany({
      include: {
        user: {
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
      results: djProfiles.length,
      data: {
        djProfiles
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get a single DJ profile
export const getDjProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const djProfile = await prisma.djProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    if (!djProfile) {
      return next(new AppError('No DJ profile found with that ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        djProfile
      }
    });
  } catch (error) {
    next(error);
  }
};

// Create a new DJ profile
export const createDjProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Check if user exists and is a DJ
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { djProfile: true }
    });

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    if (user.role !== 'DJ') {
      return next(new AppError('Only DJs can create a DJ profile', 403));
    }

    if (user.djProfile) {
      return next(new AppError('DJ profile already exists for this user', 400));
    }

    // Extract profile data from request body
    const {
      genre,
      hourlyRate,
      bio,
      latitude,
      longitude,
      photoUrl,
      availabilityCalendar
    } = req.body;

    // Create DJ profile
    const djProfile = await prisma.djProfile.create({
      data: {
        userId: req.user.id,
        genre,
        hourlyRate: hourlyRate ? parseFloat(hourlyRate) : null,
        bio,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        photoUrl,
        availabilityCalendar
      }
    });

    res.status(201).json({
      status: 'success',
      data: {
        djProfile
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update a DJ profile
export const updateDjProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    // Check if profile exists
    const existingProfile = await prisma.djProfile.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!existingProfile) {
      return next(new AppError('No DJ profile found with that ID', 404));
    }

    // Check if user is the owner of the profile
    if (existingProfile.userId !== req.user.id) {
      return next(new AppError('You can only update your own profile', 403));
    }

    // Extract profile data from request body
    const {
      genre,
      hourlyRate,
      bio,
      latitude,
      longitude,
      photoUrl,
      availabilityCalendar
    } = req.body;

    // Update DJ profile
    const updatedDjProfile = await prisma.djProfile.update({
      where: { id },
      data: {
        genre,
        hourlyRate: hourlyRate ? parseFloat(hourlyRate) : undefined,
        bio,
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        photoUrl,
        availabilityCalendar
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        djProfile: updatedDjProfile
      }
    });
  } catch (error) {
    next(error);
  }
};