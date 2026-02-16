const mongoose = require('mongoose');
const Event = require('./models/Event');
require('dotenv').config();

const sampleEvents = [
  {
    title: "Tech Conference 2024",
    organizer: "Tech Innovations Inc.",
    location: "San Francisco Convention Center",
    dateTime: new Date("2024-06-15T09:00:00"),
    description: "Annual technology conference featuring latest innovations in AI and software development.",
    category: "Technology",
    capacity: 500,
    bookedSeats: 0,
    tags: ["technology", "conference", "networking"]
  },
  {
    title: "Summer Music Festival",
    organizer: "City Events",
    location: "Central Park, New York",
    dateTime: new Date("2024-07-20T14:00:00"),
    description: "Outdoor music festival featuring local and international artists.",
    category: "Music",
    capacity: 1000,
    bookedSeats: 0,
    tags: ["music", "festival", "outdoor"]
  },
  {
    title: "Startup Networking Mixer",
    organizer: "Startup Grind",
    location: "Downtown Innovation Hub",
    dateTime: new Date("2024-05-10T18:30:00"),
    description: "Connect with founders, investors, and tech enthusiasts.",
    category: "Networking",
    capacity: 150,
    bookedSeats: 0,
    tags: ["startup", "networking", "business"]
  },
  {
    title: "Digital Marketing Workshop",
    organizer: "Marketing Pros",
    location: "Virtual Event",
    dateTime: new Date("2024-06-05T10:00:00"),
    description: "Learn the latest digital marketing strategies from industry experts.",
    category: "Workshop",
    capacity: 200,
    bookedSeats: 0,
    tags: ["marketing", "workshop", "digital"]
  },
  {
    title: "Charity Gala Dinner",
    organizer: "Community Foundation",
    location: "Grand Hotel Ballroom",
    dateTime: new Date("2024-08-25T19:00:00"),
    description: "Annual fundraising gala supporting local community programs.",
    category: "Charity",
    capacity: 300,
    bookedSeats: 0,
    tags: ["charity", "gala", "fundraising"]
  },
  {
    title: "Fitness Bootcamp",
    organizer: "FitLife Studios",
    location: "Beachfront Park",
    dateTime: new Date("2024-06-22T08:00:00"),
    description: "Intensive outdoor fitness session for all levels.",
    category: "Sports",
    capacity: 50,
    bookedSeats: 0,
    tags: ["fitness", "health", "outdoor"]
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-platform');
    
    await Event.deleteMany({}); // Clear existing events
    await Event.insertMany(sampleEvents);
    
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();