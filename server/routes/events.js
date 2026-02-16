const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Event = require('../models/Event');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get events with pagination, search, and filters
router.get('/', [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('search').optional().isString(),
  query('category').optional().isString(),
  query('location').optional().isString(),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('sortBy').optional().isIn(['dateTime', 'title', 'capacity', 'bookedSeats']),
  query('sortOrder').optional().isIn(['asc', 'desc'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter query
    const filter = {};

    // Text search
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { organizer: { $regex: req.query.search, $options: 'i' } },
        { tags: { $in: [new RegExp(req.query.search, 'i')] } }
      ];
    }

    // Category filter
    if (req.query.category) {
      filter.category = req.query.category;
    }

    // Location filter
    if (req.query.location) {
      filter.location = { $regex: req.query.location, $options: 'i' };
    }

    // Date range filter
    if (req.query.startDate || req.query.endDate) {
      filter.dateTime = {};
      if (req.query.startDate) {
        filter.dateTime.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        filter.dateTime.$lte = new Date(req.query.endDate);
      }
    }

    // Build sort options
    const sort = {};
    if (req.query.sortBy) {
      sort[req.query.sortBy] = req.query.sortOrder === 'desc' ? -1 : 1;
    } else {
      sort.dateTime = 1; // Default sort by upcoming events
    }

    // Execute query
    const events = await Event.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Event.countDocuments(filter);

    res.json({
      events,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Register for event
router.post('/:id/register', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is already registered
    if (event.attendees.includes(req.userId)) {
      return res.status(400).json({ error: 'Already registered for this event' });
    }

    // Check seat availability
    if (!event.hasAvailableSeats()) {
      return res.status(400).json({ error: 'No seats available' });
    }

    // Use transaction-like approach to prevent race conditions
    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { bookedSeats: 1 },
        $addToSet: { attendees: req.userId }
      },
      { new: true, runValidators: true }
    );

    // Add event to user's registered events
    await User.findByIdAndUpdate(
      req.userId,
      { $addToSet: { registeredEvents: event._id } }
    );

    res.json({
      message: 'Successfully registered for event',
      event: updatedEvent
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel registration
router.delete('/:id/cancel', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is registered
    if (!event.attendees.includes(req.userId)) {
      return res.status(400).json({ error: 'Not registered for this event' });
    }

    // Update event
    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { bookedSeats: -1 },
        $pull: { attendees: req.userId }
      },
      { new: true }
    );

    // Remove event from user's registered events
    await User.findByIdAndUpdate(
      req.userId,
      { $pull: { registeredEvents: event._id } }
    );

    res.json({
      message: 'Successfully cancelled registration',
      event: updatedEvent
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;