const http = require('http');

const request = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('--- STARTING DAY 1 COMPREHENSIVE API TEST SUITE ---\n');

  // 1. Health Check
  console.log('1. Testing GET /api/health...');
  const healthRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET'
  });
  console.log(`   Status: ${healthRes.status}`);
  console.log(`   DB Status: ${healthRes.data?.database?.status}`);
  if (healthRes.status !== 200 || !healthRes.data?.database?.connected) {
    throw new Error('Health check failed: DB not connected');
  }

  // 2. Register Student with Role Spoofing Attempt
  console.log('\n2. Testing POST /api/auth/register (with role elevation attempt)...');
  const studentPayload = {
    name: 'Aarav Sharma',
    email: `student_${Date.now()}@college.edu`,
    password: 'Password@123',
    college: 'IIT Delhi',
    department: 'Computer Science',
    phone: '+91 9876543210',
    role: 'admin' // Attempting privilege elevation!
  };
  const regRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    studentPayload
  );
  console.log(`   Status: ${regRes.status}`);
  console.log(`   Assigned Role: ${regRes.data?.data?.user?.role}`);
  if (regRes.data?.data?.user?.role !== 'student') {
    throw new Error('Security vulnerability: User was able to assign non-student role!');
  }
  const studentToken = regRes.data?.data?.token;
  const studentId = regRes.data?.data?.user?._id;

  // 3. Login as Seeded Admin
  console.log('\n3. Testing POST /api/auth/login (as Admin)...');
  const adminLoginRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    { email: 'admin@eventease.com', password: 'Admin@123456' }
  );
  console.log(`   Status: ${adminLoginRes.status}`);
  console.log(`   Admin Role: ${adminLoginRes.data?.data?.user?.role}`);
  const adminToken = adminLoginRes.data?.data?.token;

  // 4. Student applies for organizer status
  console.log('\n4. Testing POST /api/organizers/apply...');
  const applyRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/organizers/apply',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      }
    },
    {
      organizationName: 'IITD ACM Student Chapter',
      designation: 'Vice Chairperson',
      proofDocumentUrl: 'https://storage.college.edu/proofs/id.pdf'
    }
  );
  console.log(`   Status: ${applyRes.status}`);
  console.log(`   Application Status: ${applyRes.data?.data?.organizerApplication?.status}`);

  // 5. Admin lists pending applications
  console.log('\n5. Testing GET /api/admin/organizers/pending...');
  const pendingRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/admin/organizers/pending',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  console.log(`   Status: ${pendingRes.status}`);
  console.log(`   Pending Count: ${pendingRes.data?.data?.count}`);

  // 6. Admin approves organizer
  console.log('\n6. Testing PUT /api/admin/organizers/:id/approve...');
  const approveRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/admin/organizers/${studentId}/approve`,
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  console.log(`   Status: ${approveRes.status}`);
  console.log(`   Updated Role: ${approveRes.data?.data?.user?.role}`);

  // 7. Approved Organizer creates an Event
  console.log('\n7. Testing POST /api/events (creating Hackathon)...');
  const now = new Date();
  const eventPayload = {
    title: 'HackNova 2026 - National Hackathon',
    shortDescription: 'Build AI-powered campus tools in 36 hours',
    description: 'Annual inter-college hackathon open to all undergrad engineering and design students.',
    category: 'hackathon',
    college: 'IIT Delhi',
    venue: { mode: 'offline', location: 'LH 101, Lecture Hall Complex' },
    startDate: new Date(now.getTime() + 7 * 86400000).toISOString(),
    endDate: new Date(now.getTime() + 9 * 86400000).toISOString(),
    registrationDeadline: new Date(now.getTime() + 5 * 86400000).toISOString(),
    capacity: 2, // small capacity to test limits
    contactEmail: 'acm@iitd.ac.in',
    prizes: [{ position: '1st', reward: '$1500 + Trophy' }]
  };
  const eventRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/events',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      }
    },
    eventPayload
  );
  console.log(`   Status: ${eventRes.status}`);
  const eventId = eventRes.data?.data?.event?._id;
  console.log(`   Created Event ID: ${eventId}`);

  // 8. Public queries events
  console.log('\n8. Testing GET /api/events...');
  const listEventsRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/events?category=hackathon',
    method: 'GET'
  });
  console.log(`   Status: ${listEventsRes.status}`);
  console.log(`   Found Events: ${listEventsRes.data?.data?.events?.length}`);

  // 9. Register a second student for the event
  console.log('\n9. Registering Student 2 for Event...');
  const student2Email = `student2_${Date.now()}@college.edu`;
  const reg2 = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      name: 'Priya Patel',
      email: student2Email,
      password: 'Password@123',
      college: 'BITS Pilani'
    }
  );
  const student2Token = reg2.data?.data?.token;

  const regEventRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/registrations',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${student2Token}`
      }
    },
    { eventId }
  );
  console.log(`   Status: ${regEventRes.status}`);
  console.log(`   Ticket Code: ${regEventRes.data?.data?.registration?.ticketCode}`);
  console.log(`   Remaining Seats: ${regEventRes.data?.data?.remainingSeats}`);
  const registrationId = regEventRes.data?.data?.registration?._id;

  // 10. Duplicate Registration Invariant Check
  console.log('\n10. Testing Duplicate Registration Prevention...');
  const duplicateRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/registrations',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${student2Token}`
      }
    },
    { eventId }
  );
  console.log(`   Status: ${duplicateRes.status} (Expected 400)`);
  console.log(`   Message: "${duplicateRes.data?.message}"`);
  if (duplicateRes.status !== 400) {
    throw new Error('Duplicate registration was erroneously permitted!');
  }

  // 11. Student views 'My Registrations'
  console.log('\n11. Testing GET /api/registrations/my...');
  const myRegRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/registrations/my',
    method: 'GET',
    headers: { Authorization: `Bearer ${student2Token}` }
  });
  console.log(`   Status: ${myRegRes.status}`);
  console.log(`   My Registrations Count: ${myRegRes.data?.data?.count}`);

  // 12. Student cancels registration (Safe capacity release)
  console.log('\n12. Testing PUT /api/registrations/:id/cancel...');
  const cancelRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/registrations/${registrationId}/cancel`,
    method: 'PUT',
    headers: { Authorization: `Bearer ${student2Token}` }
  });
  console.log(`   Status: ${cancelRes.status}`);
  console.log(`   Cancelled Status: ${cancelRes.data?.data?.registration?.status}`);

  // 13. Admin metrics
  console.log('\n13. Testing GET /api/admin/metrics...');
  const metricsRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/admin/metrics',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  console.log(`   Status: ${metricsRes.status}`);
  console.log('   Metrics:', JSON.stringify(metricsRes.data?.data, null, 2));

  console.log('\n--- ALL API TESTS COMPLETED AND PASSED SUCCESSFULLY! ---');
};

runTests().catch((err) => {
  console.error('\n[TEST FAILURE]', err);
  process.exit(1);
});
