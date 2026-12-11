const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Staff = require('./models/Staff');
const Complaint = require('./models/Complaint');

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing collections...');
    await Promise.all([
      Complaint.deleteMany({}),
      Staff.deleteMany({}),
      User.deleteMany({}),
    ]);

    console.log('Creating users...');
    const admin = await User.create({
      name: 'Dr. Rajesh Verma',
      email: 'admin@hostelhub.com',
      password: 'Admin@123',
      role: 'admin',
      rollNumber: 'WARDEN-01',
      hostelBlock: 'Admin Block',
      roomNumber: 'Office 101',
      phone: '+91 98765 00001',
    });

    const students = [];
    const studentProfiles = [
      {
        name: 'Aarav Sharma',
        email: 'student1@hostelhub.com',
        password: 'Student@123',
        role: 'student',
        rollNumber: 'CS23B014',
        hostelBlock: 'Block A',
        roomNumber: '204',
        phone: '+91 98765 11001',
      },
      {
        name: 'Priya Nair',
        email: 'student2@hostelhub.com',
        password: 'Student@123',
        role: 'student',
        rollNumber: 'EC23B042',
        hostelBlock: 'Block B',
        roomNumber: '112',
        phone: '+91 98765 11002',
      },
      {
        name: 'Rohan Deshmukh',
        email: 'student3@hostelhub.com',
        password: 'Student@123',
        role: 'student',
        rollNumber: 'ME22B089',
        hostelBlock: 'Block C',
        roomNumber: '308',
        phone: '+91 98765 11003',
      },
    ];

    for (const profile of studentProfiles) {
      students.push(await User.create(profile));
    }

    console.log('Creating maintenance staff...');
    const staffList = await Staff.insertMany([
      {
        name: 'Suresh Kumar',
        phone: '+91 98111 22001',
        specialization: 'Electrician',
        isAvailable: true,
      },
      {
        name: 'Ramesh Yadav',
        phone: '+91 98111 22002',
        specialization: 'Plumber',
        isAvailable: true,
      },
      {
        name: 'Mahesh Mistri',
        phone: '+91 98111 22003',
        specialization: 'Carpenter',
        isAvailable: true,
      },
      {
        name: 'Kavita Devi',
        phone: '+91 98111 22004',
        specialization: 'Cleaner',
        isAvailable: true,
      },
      {
        name: 'Vikram Singh',
        phone: '+91 98111 22005',
        specialization: 'Network Technician',
        isAvailable: false,
      },
    ]);

    const [electrician, plumber, carpenter, cleaner, networkTech] = staffList;
    const [s1, s2, s3] = students;

    console.log('Creating 12 sample complaints...');
    const sampleComplaints = [
      {
        title: 'Ceiling fan making loud grinding noise and sparking',
        description:
          'The ceiling fan above the study desk started sparking when switched to speed 4. It smells slightly burnt so we turned off the MCB.',
        category: 'Electrical',
        priority: 'Urgent',
        status: 'In Progress',
        student: s1._id,
        hostelBlock: s1.hostelBlock,
        roomNumber: s1.roomNumber,
        assignedTo: electrician._id,
        adminRemarks: 'Electrician inspecting capacitor and wiring today.',
        createdAt: hoursAgo(20),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(20) },
          {
            status: 'Assigned',
            note: `Assigned to ${electrician.name} (Electrician)`,
            changedAt: hoursAgo(18),
          },
          {
            status: 'In Progress',
            note: 'Replacement capacitor ordered; technician on site.',
            changedAt: hoursAgo(6),
          },
        ],
      },
      {
        title: 'Leaking washbasin pipe flooding bathroom floor',
        description:
          'The flexible PVC outlet pipe beneath the second washbasin on Floor 2 has cracked, causing continuous water leakage.',
        category: 'Plumbing',
        priority: 'Urgent',
        status: 'Assigned',
        student: s1._id,
        hostelBlock: s1.hostelBlock,
        roomNumber: '201-Washroom',
        assignedTo: plumber._id,
        adminRemarks: 'Assigned to plumbing team on priority.',
        createdAt: hoursAgo(14),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(14) },
          {
            status: 'Assigned',
            note: `Assigned to ${plumber.name} (Plumber)`,
            changedAt: hoursAgo(10),
          },
        ],
      },
      {
        title: 'Wi-Fi router disconnecting every 15 minutes in Wing B',
        description:
          'Access point B1-AP3 drops packets frequently during evening hours, affecting online classes and assignment submissions.',
        category: 'Wi-Fi/Internet',
        priority: 'High',
        status: 'Resolved',
        student: s2._id,
        hostelBlock: s2.hostelBlock,
        roomNumber: s2.roomNumber,
        assignedTo: networkTech._id,
        adminRemarks: 'Firmware upgraded and channel interference resolved.',
        rating: 5,
        feedback: 'Very fast resolution, Wi-Fi speed is stable now!',
        createdAt: hoursAgo(72),
        resolvedAt: hoursAgo(48),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(72) },
          {
            status: 'Assigned',
            note: `Assigned to ${networkTech.name} (Network Technician)`,
            changedAt: hoursAgo(68),
          },
          {
            status: 'In Progress',
            note: 'Testing signal strength and replacing PoE injector.',
            changedAt: hoursAgo(56),
          },
          {
            status: 'Resolved',
            note: 'Firmware upgraded and channel interference resolved.',
            changedAt: hoursAgo(48),
          },
        ],
      },
      {
        title: 'Broken wardrobe latch and loose study chair leg',
        description:
          'The metal latch on the left cupboard door broke off and one chair leg wobbles dangerously.',
        category: 'Furniture',
        priority: 'Medium',
        status: 'Pending',
        student: s3._id,
        hostelBlock: s3.hostelBlock,
        roomNumber: s3.roomNumber,
        createdAt: hoursAgo(8),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(8) },
        ],
      },
      {
        title: 'Corridor dustbins overflowing near staircase',
        description:
          'The 3rd floor corridor near the east staircase has not been swept or cleared for two days.',
        category: 'Cleaning',
        priority: 'Medium',
        status: 'Resolved',
        student: s3._id,
        hostelBlock: s3.hostelBlock,
        roomNumber: '3rd Floor Corridor',
        assignedTo: cleaner._id,
        adminRemarks: 'Sanitation team cleared bins and mopped the floor.',
        rating: 4,
        feedback: 'Cleaned properly after update.',
        createdAt: hoursAgo(50),
        resolvedAt: hoursAgo(38),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(50) },
          {
            status: 'Assigned',
            note: `Assigned to ${cleaner.name} (Cleaner)`,
            changedAt: hoursAgo(46),
          },
          {
            status: 'Resolved',
            note: 'Sanitation team cleared bins and mopped the floor.',
            changedAt: hoursAgo(38),
          },
        ],
      },
      {
        title: 'Cold dinner served and drinking water cooler empty in Mess',
        description:
          'At 8:45 PM, the chapatis and dal were lukewarm and the main water dispenser beside the counter was out of water.',
        category: 'Mess/Food',
        priority: 'High',
        status: 'In Progress',
        student: s2._id,
        hostelBlock: s2.hostelBlock,
        roomNumber: 'Central Mess',
        adminRemarks: 'Mess committee notified; reviewing vendor schedule.',
        createdAt: hoursAgo(30),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(30) },
          {
            status: 'In Progress',
            note: 'Mess supervisor instructed to keep warmers active until 9:30 PM.',
            changedAt: hoursAgo(22),
          },
        ],
      },
      {
        title: 'Main gate biometric scanner unresponsive at night',
        description:
          'Students returning from library after 10 PM had to wait because the fingerprint reader failed to recognize IDs.',
        category: 'Security',
        priority: 'High',
        status: 'Pending',
        student: s1._id,
        hostelBlock: 'Block A',
        roomNumber: 'Main Gate',
        createdAt: hoursAgo(5),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(5) },
        ],
      },
      {
        title: 'Study room tube light flickering continuously',
        description:
          'Two LED battens in the Block B reading room flicker nonstop, making it hard to read in the evening.',
        category: 'Electrical',
        priority: 'Low',
        status: 'Resolved',
        student: s2._id,
        hostelBlock: s2.hostelBlock,
        roomNumber: 'Reading Room',
        assignedTo: electrician._id,
        adminRemarks: 'Replaced both LED tube units.',
        createdAt: hoursAgo(96),
        resolvedAt: hoursAgo(76),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(96) },
          {
            status: 'Assigned',
            note: `Assigned to ${electrician.name} (Electrician)`,
            changedAt: hoursAgo(90),
          },
          {
            status: 'Resolved',
            note: 'Replaced both LED tube units.',
            changedAt: hoursAgo(76),
          },
        ],
      },
      {
        title: 'Shower head clogged with hard-water deposits',
        description:
          'Water pressure in Room 308 attached washroom shower is very low due to mineral scaling.',
        category: 'Plumbing',
        priority: 'Low',
        status: 'Pending',
        student: s3._id,
        hostelBlock: s3.hostelBlock,
        roomNumber: s3.roomNumber,
        createdAt: hoursAgo(3),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(3) },
        ],
      },
      {
        title: 'Window mosquito mesh torn in Room 112',
        description:
          'The corner of the sliding window mesh is ripped open, letting mosquitoes into the room.',
        category: 'Furniture',
        priority: 'Medium',
        status: 'Assigned',
        student: s2._id,
        hostelBlock: s2.hostelBlock,
        roomNumber: s2.roomNumber,
        assignedTo: carpenter._id,
        adminRemarks: 'Carpenter scheduled for tomorrow morning.',
        createdAt: hoursAgo(18),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(18) },
          {
            status: 'Assigned',
            note: `Assigned to ${carpenter.name} (Carpenter)`,
            changedAt: hoursAgo(12),
          },
        ],
      },
      {
        title: 'Request to install personal AC unit in student room',
        description:
          'I would like hostel maintenance to wire and install a personal split AC in my room.',
        category: 'Other',
        priority: 'Low',
        status: 'Rejected',
        student: s1._id,
        hostelBlock: s1.hostelBlock,
        roomNumber: s1.roomNumber,
        adminRemarks:
          'Personal air conditioners are not permitted under hostel electrical load guidelines.',
        createdAt: hoursAgo(120),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(120) },
          {
            status: 'Rejected',
            note: 'Personal air conditioners are not permitted under hostel electrical load guidelines.',
            changedAt: hoursAgo(110),
          },
        ],
      },
      {
        title: 'Water dispenser cooling unit not working on Floor 1',
        description:
          'The drinking water cooler near Room 105 is dispensing warm water and its indicator light is off.',
        category: 'Electrical',
        priority: 'High',
        status: 'Resolved',
        student: s2._id,
        hostelBlock: 'Block B',
        roomNumber: '1st Floor Lobby',
        assignedTo: electrician._id,
        adminRemarks: 'Thermostat replaced and compressor tested.',
        rating: 5,
        feedback: 'Chilled water is back, thank you!',
        createdAt: hoursAgo(64),
        resolvedAt: hoursAgo(52),
        statusHistory: [
          { status: 'Pending', note: 'Complaint submitted by student', changedAt: hoursAgo(64) },
          {
            status: 'Assigned',
            note: `Assigned to ${electrician.name} (Electrician)`,
            changedAt: hoursAgo(60),
          },
          {
            status: 'In Progress',
            note: 'Replacing faulty thermostat relay.',
            changedAt: hoursAgo(56),
          },
          {
            status: 'Resolved',
            note: 'Thermostat replaced and compressor tested.',
            changedAt: hoursAgo(52),
          },
        ],
      },
    ];

    for (const item of sampleComplaints) {
      await Complaint.create(item);
    }

    console.log('Seed completed successfully!');
    console.log(`Admin: ${admin.email} / Admin@123`);
    console.log('Students: student1@hostelhub.com, student2@hostelhub.com, student3@hostelhub.com / Student@123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seedDatabase();
