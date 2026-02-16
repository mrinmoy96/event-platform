const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Event = require('../models/Event');

const router = express.Router();

// Get user's registered events
router.get('/my-events', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate({
        path: 'registeredEvents',
        match: { dateTime: { $exists: true } } // Ensure events exist
      });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Categorize events
    const now = new Date();
    const events = user.registeredEvents;

    const upcoming = events.filter(event => new Date(event.dateTime) > now);
    const past = events.filter(event => new Date(event.dateTime) <= now);

    res.json({
      allEvents: events,
      upcoming,
      past,
      totalRegistered: events.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select('-password')
      .populate('registeredEvents');
    
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;