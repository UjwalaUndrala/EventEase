const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const generateTicketCode = require('../utils/generateTicketCode');

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventease';

  try {
    console.log(`[SeedEvents] Connecting to MongoDB: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    // 1. Create or Find Demo Student
    let student = await User.findOne({ email: 'student@eventease.com' });
    if (!student) {
      student = await User.create({
        name: 'Rohan Verma',
        email: 'student@eventease.com',
        password: 'Student@123456',
        role: 'student',
        college: 'Delhi Technological University (DTU)',
        department: 'Computer Science & Engineering',
        phone: '+91 9811223344',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        organizerApplication: { status: 'none' }
      });
      console.log(`[SeedEvents] Demo Student created: ${student.email}`);
    } else {
      console.log(`[SeedEvents] Demo Student found: ${student.email}`);
    }

    // 2. Create or Find Verified Organizer
    let organizer = await User.findOne({ email: 'organizer@eventease.com' });
    if (!organizer) {
      organizer = await User.create({
        name: 'Dr. Priya Narang',
        email: 'organizer@eventease.com',
        password: 'Organizer@123456',
        role: 'organizer',
        college: 'IIT Delhi',
        department: 'Department of Design & Computing',
        phone: '+91 9988776655',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        organizerApplication: {
          status: 'approved',
          organizationName: 'ACM & Technical Council IIT Delhi',
          designation: 'Faculty Lead',
          appliedAt: new Date(),
          reviewedAt: new Date()
        }
      });
      console.log(`[SeedEvents] Verified Organizer created: ${organizer.email}`);
    }

    // 3. Clean up sample events and insert rich diverse campus events
    await Event.deleteMany({});
    console.log('[SeedEvents] Cleared existing events to re-seed clean dataset.');

    const now = Date.now();
    const day = 86400000;

    const eventsData = [
      {
        title: 'HackNova 2026 – National AI & Web3 Hackathon',
        shortDescription: 'Build high-impact AI agents and decentralized solutions in an intensive 36-hour hackathon.',
        description: 'HackNova brings together top collegiate developers, designers, and innovators across India. Compete for major cash prizes, investor mentorship, and job opportunities with top engineering startups.',
        category: 'hackathon',
        organizer: organizer._id,
        college: 'IIT Delhi',
        venue: {
          mode: 'offline',
          location: 'LH-101, Bharti Building',
          address: 'Hauz Khas, New Delhi'
        },
        bannerUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80',
        startDate: new Date(now + 4 * day),
        endDate: new Date(now + 6 * day),
        registrationDeadline: new Date(now + 3 * day),
        capacity: 150,
        registeredCount: 0,
        registrationFee: 0,
        tags: ['AI', 'Hackathon', 'Web3', 'Competitive Coding'],
        status: 'published',
        prizes: [
          { position: '1st Place', reward: '₹1,50,000 + Trophy + Cloud Credits' },
          { position: '2nd Place', reward: '₹75,000 + Goodies' },
          { position: 'Best UI/UX', reward: '₹25,000' }
        ],
        rules: ['Teams of 2-4 members', 'Open source projects only', 'College ID mandatory at venue'],
        contactEmail: 'hacknova@iitd.ac.in',
        contactPhone: '+91 11 2659 1000'
      },
      {
        title: 'Cloud & Kubernetes Hands-On Workshop',
        shortDescription: 'Learn Docker containerization, Kubernetes orchestration, and cloud native CI/CD from scratch.',
        description: 'A deep dive into cloud native architecture with industry experts from Google Cloud and RedHat. Bring your laptops for guided lab sessions with free cloud credits.',
        category: 'workshop',
        organizer: organizer._id,
        college: 'Delhi Technological University (DTU)',
        venue: {
          mode: 'hybrid',
          location: 'SPS-04 Auditorium & Google Meet',
          address: 'Shahbad Daulatpur, Bawana Road, Delhi'
        },
        bannerUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80',
        startDate: new Date(now + 8 * day),
        endDate: new Date(now + 9 * day),
        registrationDeadline: new Date(now + 7 * day),
        capacity: 80,
        registeredCount: 0,
        registrationFee: 199,
        tags: ['DevOps', 'Cloud', 'Docker', 'Kubernetes'],
        status: 'published',
        prizes: [{ position: 'Certification', reward: 'Official Workshop Completion Certificate' }],
        rules: ['Basic Linux command knowledge recommended', 'Charge laptops prior to attendance'],
        contactEmail: 'devops.dtu@acm.org',
        contactPhone: '+91 9811002233'
      },
      {
        title: 'Algolympics – Inter-College Competitive Coding Arena',
        shortDescription: 'Solve complex algorithmic and data structure puzzles in a fast-paced ACM-ICPC style contest.',
        description: 'Test your algorithmic precision and problem-solving speed across 3 divisions. Top performers qualify for national placement referrals.',
        category: 'coding',
        organizer: organizer._id,
        college: 'BITS Pilani',
        venue: {
          mode: 'online',
          location: 'Codeforces Platform & Discord Live Stream',
          address: 'Online'
        },
        bannerUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
        startDate: new Date(now + 12 * day),
        endDate: new Date(now + 13 * day),
        registrationDeadline: new Date(now + 11 * day),
        capacity: 300,
        registeredCount: 0,
        registrationFee: 0,
        tags: ['Algorithms', 'DSA', 'Competitive Programming', 'C++'],
        status: 'published',
        prizes: [
          { position: 'Rank 1', reward: '₹50,000 + Mechanical Keyboard' },
          { position: 'Rank 2-5', reward: '₹15,000 + Swag Kits' }
        ],
        rules: ['Individual participation only', 'Plagiarism detection strictly enabled'],
        contactEmail: 'coding@bits-pilani.ac.in',
        contactPhone: '+91 1596 245073'
      },
      {
        title: 'National Robotics & Embedded Systems Symposium',
        shortDescription: 'Keynotes, paper presentations, and live autonomous rover demonstrations by premier research labs.',
        description: 'Explore the future of autonomous systems, drones, and edge robotics. Features guest lectures by IEEE fellows and live project exhibitions.',
        category: 'symposium',
        organizer: organizer._id,
        college: 'IIT Roorkee',
        venue: {
          mode: 'offline',
          location: 'Senate Hall, Main Building',
          address: 'Roorkee, Uttarakhand'
        },
        bannerUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80',
        startDate: new Date(now + 16 * day),
        endDate: new Date(now + 18 * day),
        registrationDeadline: new Date(now + 14 * day),
        capacity: 200,
        registeredCount: 0,
        registrationFee: 350,
        tags: ['Robotics', 'IoT', 'Hardware', 'Research'],
        status: 'published',
        prizes: [{ position: 'Best Paper Award', reward: '₹40,000 + IEEE Publication grant' }],
        rules: ['Abstract submission required for presenters', 'Delegate pass covers conference kit'],
        contactEmail: 'symposium@iitr.ac.in',
        contactPhone: '+91 1332 285311'
      },
      {
        title: 'Echoes 2026 – Inter-University Cultural Carnival',
        shortDescription: 'The biggest college cultural festival featuring battle of the bands, street play, and pro-night.',
        description: '3 days of dance, music, drama, fashion and literary events. Culminates with a celebrity live concert on the open-air theatre stage.',
        category: 'cultural',
        organizer: organizer._id,
        college: 'St. Xavier\'s College, Mumbai',
        venue: {
          mode: 'offline',
          location: 'OAT & Central Lawn',
          address: 'Mahapalika Marg, Mumbai'
        },
        bannerUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&auto=format&fit=crop&q=80',
        startDate: new Date(now + 20 * day),
        endDate: new Date(now + 23 * day),
        registrationDeadline: new Date(now + 19 * day),
        capacity: 500,
        registeredCount: 0,
        registrationFee: 0,
        tags: ['Music', 'Dance', 'Drama', 'Concert'],
        status: 'published',
        prizes: [{ position: 'Champion College Trophy', reward: 'Rolling Trophy + ₹2,00,000' }],
        rules: ['Valid student ID required', 'Entry closes at 6:30 PM each evening'],
        contactEmail: 'fest@xaviers.edu',
        contactPhone: '+91 22 2262 0661'
      },
      {
        title: 'NextGen LLMs: Prompt Engineering & Fine-Tuning Webinar',
        shortDescription: 'Virtual masterclass on customizing open-source LLMs with LoRA and building agent workflows.',
        description: 'Learn parameter-efficient fine-tuning (PEFT), prompt chaining, and tool-augmented generation with interactive code walkthroughs.',
        category: 'webinar',
        organizer: organizer._id,
        college: 'IIIT Hyderabad',
        venue: {
          mode: 'online',
          location: 'Zoom Webinar Link (Sent upon registration)',
          address: 'Virtual'
        },
        bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
        startDate: new Date(now + 2 * day),
        endDate: new Date(now + 2 * day + 3 * 3600000),
        registrationDeadline: new Date(now + 1 * day),
        capacity: 400,
        registeredCount: 0,
        registrationFee: 0,
        tags: ['AI', 'LLM', 'Machine Learning', 'Python'],
        status: 'published',
        prizes: [{ position: 'Participation', reward: 'Digital Certificate + GitHub Starter Repos' }],
        rules: ['Webcam optional, mic muted during presentation'],
        contactEmail: 'ai-lab@iiit.ac.in',
        contactPhone: '+91 40 6653 1000'
      }
    ];

    const createdEvents = await Event.insertMany(eventsData);
    console.log(`[SeedEvents] Successfully inserted ${createdEvents.length} events!`);

    // 4. Seed initial registrations for demo student
    await Registration.deleteMany({ student: student._id });
    console.log('[SeedEvents] Cleared student registrations to re-seed clean records.');

    // Register student for HackNova and Cloud Workshop
    const event1 = createdEvents[0]; // HackNova
    const event2 = createdEvents[1]; // Workshop
    const event3 = createdEvents[5]; // NextGen LLMs Webinar

    const reg1 = await Registration.create({
      event: event1._id,
      student: student._id,
      ticketCode: generateTicketCode(event1.category),
      status: 'confirmed',
      registrationDate: new Date(now - 2 * day),
      studentSnapshot: {
        name: student.name,
        email: student.email,
        college: student.college,
        department: student.department,
        phone: student.phone
      }
    });
    await Event.findByIdAndUpdate(event1._id, { $inc: { registeredCount: 1 } });

    const reg2 = await Registration.create({
      event: event2._id,
      student: student._id,
      ticketCode: generateTicketCode(event2.category),
      status: 'confirmed',
      registrationDate: new Date(now - 1 * day),
      studentSnapshot: {
        name: student.name,
        email: student.email,
        college: student.college,
        department: student.department,
        phone: student.phone
      }
    });
    await Event.findByIdAndUpdate(event2._id, { $inc: { registeredCount: 1 } });

    const reg3 = await Registration.create({
      event: event3._id,
      student: student._id,
      ticketCode: generateTicketCode(event3.category),
      status: 'confirmed',
      registrationDate: new Date(now - 4 * 3600000),
      studentSnapshot: {
        name: student.name,
        email: student.email,
        college: student.college,
        department: student.department,
        phone: student.phone
      }
    });
    await Event.findByIdAndUpdate(event3._id, { $inc: { registeredCount: 1 } });

    console.log(`[SeedEvents] Created 3 verified registrations for demo student.`);
    console.log(`[SeedEvents] Seed complete! Demo login: student@eventease.com / Student@123456`);
    process.exit(0);
  } catch (error) {
    console.error(`[SeedEvents Error] ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
