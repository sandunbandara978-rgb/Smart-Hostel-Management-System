// ─── Generic CRUD ───────────────────────────────────────────
export const getAll = (key) => JSON.parse(localStorage.getItem(key) || '[]');
export const setAll = (key, data) => localStorage.setItem(key, JSON.stringify(data));
export const addItem = (key, item) => { const list = getAll(key); list.push(item); setAll(key, list); };
export const updateItem = (key, id, updates) => {
  const list = getAll(key).map(i => i.id === id ? { ...i, ...updates } : i);
  setAll(key, list);
};
export const deleteItem = (key, id) => setAll(key, getAll(key).filter(i => i.id !== id));
export const findById = (key, id) => getAll(key).find(i => i.id === id);

// ─── KEYS ───────────────────────────────────────────────────
export const KEYS = {
  USERS: 'hms_users',
  ROOMS: 'hms_rooms',
  STUDENTS: 'hms_students',
  FEES: 'hms_fees',
  LEAVE: 'hms_leave',
  COMPLAINTS: 'hms_complaints',
  ATTENDANCE: 'hms_attendance',
  VISITORS: 'hms_visitors',
  NOTIFICATIONS: 'hms_notifications',
  NOTICES: 'hms_notices',
  EMAIL_SMS_LOGS: 'hms_email_sms_logs',
  HOSTEL_BRANCH: 'hms_hostel_branch',
};

// ─── GOOGLE MAPS LOCATIONS ────────────────────────────────────
export const BRANCH_MAPS = {
  Colombo: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.798163012879!2d79.8524673147743!3d6.914728595003789!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae2596ab5b94f6f%3A0xc08182f2a7a3a948!2sColombo%20City%20Hostel!5e0!3m2!1sen!2slk!4v1625219985012!5m2!1sen!2slk",
  Kandy: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3957.573934320953!2d80.6318991147762!3d7.289297694738871!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae3662b2acbe8b9%3A0x6339db0ebd022d4f!2sKandy%20Hillside%20Hostel!5e0!3m2!1sen!2slk!4v1625220025012!5m2!1sen!2slk"
};

// ─── MOCK CHATBOT FAQS ──────────────────────────────────────
export const CHATBOT_RULES = [
  { queries: ['wifi', 'internet', 'password'], response: 'The hostel high-speed WiFi password is "HMSProPass2026". Standard speed is 100Mbps. If you experience drops, please file a complaint in the Internet category!' },
  { queries: ['mess', 'dinner', 'lunch', 'breakfast', 'food', 'time'], response: 'Mess timings: Breakfast 7:00 AM - 9:00 AM. Lunch 12:30 PM - 2:30 PM. Tea & Snacks 5:00 PM - 6:00 PM. Dinner 7:30 PM - 9:30 PM. Meals are served in the Ground Floor Refectory.' },
  { queries: ['leave', 'outstation', 'form'], response: 'To request leave, go to the Leave Request tab in your dashboard, select the dates and submit. Warden Nishad receives it instantly and will approve/reject it.' },
  { queries: ['visitor', 'friend', 'parents', 'allow'], response: 'Visitors are allowed between 9:00 AM and 6:00 PM. They must register at the warden security desk. Access inside student rooms is restricted unless approved by the Warden.' },
  { queries: ['fee', 'pay', 'due', 'fine'], response: 'Hostel fees are generated monthly. You can pay directly inside the Fee Payment tab using our mock checkout. Late payments after the 10th of each month incur a Rs. 500 fine.' },
  { queries: ['emergency', 'sos', 'medical', 'hospital'], response: 'In case of a medical or safety emergency, click the red EMERGENCY SOS button at the bottom of your sidebar. The Warden and Admin will be instantly notified with loud sound alerts!' },
  { queries: ['laundry', 'washing'], response: 'Washing machines are located in B-Block 3rd floor. Token costs Rs. 150, purchasable at the Warden Desk. Timings: 6:00 AM - 10:00 PM.' }
];

export const getBotResponse = (msg) => {
  const clean = msg.toLowerCase();
  const rule = CHATBOT_RULES.find(r => r.queries.some(q => clean.includes(q)));
  if (rule) return rule.response;
  return "I'm the HMS Pro AI Assistant. I can help with Wifi, Mess timings, Fee payment, Visitors terms, Leave requests, and Emergency SOS. What can I help you with today?";
};

// ─── SEED DATA ──────────────────────────────────────────────
export const seedData = () => {
  if (localStorage.getItem('hms_seeded_v2')) return;

  // Selected branch: default to Colombo City Hostel
  localStorage.setItem(KEYS.HOSTEL_BRANCH, 'Colombo');

  // Users
  setAll(KEYS.USERS, [
    { id: 'u1', name: 'Admin Administrator', email: 'admin@hostel.com', password: 'admin123', role: 'admin', linkedStudentId: null },
    { id: 'u2', name: 'Sandun Perera', email: 'sandun@hostel.com', password: 'student123', role: 'student', linkedStudentId: 's1' },
    { id: 'u3', name: 'Amal Fernando', email: 'amal@hostel.com', password: 'student123', role: 'student', linkedStudentId: 's2' },
    { id: 'u4', name: 'Warden Wickramashinghe', email: 'warden@hostel.com', password: 'warden123', role: 'warden', linkedStudentId: null },
    { id: 'u5', name: 'Parent Silva', email: 'parent@hostel.com', password: 'parent123', role: 'parent', linkedStudentId: 's1' },
    { id: 'u6', name: 'Priya Kumari', email: 'priya@hostel.com', password: 'student123', role: 'student', linkedStudentId: 's4' },
  ]);

  // Rooms (Multi-hostel Branch field added: branch)
  setAll(KEYS.ROOMS, [
    { id: 'r1', branch: 'Colombo', block: 'A', number: '101', capacity: 2, occupants: ['s1'], preferences: { ac: true, studyHours: 'quiet', lifestyle: 'early-bird' } },
    { id: 'r2', branch: 'Colombo', block: 'A', number: '102', capacity: 2, occupants: ['s2', 's3'], preferences: { ac: false, studyHours: 'moderate', lifestyle: 'night-owl' } },
    { id: 'r3', branch: 'Colombo', block: 'B', number: '201', capacity: 3, occupants: [], preferences: { ac: true, studyHours: 'quiet', lifestyle: 'night-owl' } },
    { id: 'r4', branch: 'Colombo', block: 'B', number: '202', capacity: 2, occupants: [], preferences: { ac: false, studyHours: 'loud', lifestyle: 'early-bird' } },
    { id: 'r5', branch: 'Colombo', block: 'C', number: '301', capacity: 4, occupants: ['s4', 's5'], preferences: { ac: false, studyHours: 'moderate', lifestyle: 'night-owl' } },
    // Kandy branch rooms
    { id: 'rk1', branch: 'Kandy', block: 'K1', number: '101', capacity: 2, occupants: [], preferences: { ac: true, studyHours: 'quiet', lifestyle: 'early-bird' } },
    { id: 'rk2', branch: 'Kandy', block: 'K1', number: '102', capacity: 2, occupants: [], preferences: { ac: false, studyHours: 'moderate', lifestyle: 'night-owl' } },
  ]);

  // Students
  setAll(KEYS.STUDENTS, [
    { id: 's1', branch: 'Colombo', name: 'Sandun Perera', email: 'sandun@hostel.com', phone: '+94771234567', course: 'BSc Software Engineering', year: 2, roomId: 'r1', userId: 'u2', active: true, preference: { ac: true, studyHours: 'quiet', lifestyle: 'early-bird' } },
    { id: 's2', branch: 'Colombo', name: 'Amal Fernando', email: 'amal@hostel.com', phone: '+94779876543', course: 'BSc Computer Science', year: 3, roomId: 'r2', userId: 'u3', active: true, preference: { ac: false, studyHours: 'moderate', lifestyle: 'night-owl' } },
    { id: 's3', branch: 'Colombo', name: 'Kamal Jayasena', email: 'kamal@hostel.com', phone: '+94761122334', course: 'BEng Civil Engineering', year: 1, roomId: 'r2', userId: null, active: true, preference: { ac: false, studyHours: 'moderate', lifestyle: 'night-owl' } },
    { id: 's4', branch: 'Colombo', name: 'Priya Kumari', email: 'priya@hostel.com', phone: '+94712233445', course: 'BBA Marketing Management', year: 2, roomId: 'r5', userId: 'u6', active: true, preference: { ac: false, studyHours: 'moderate', lifestyle: 'night-owl' } },
    { id: 's5', branch: 'Colombo', name: 'Nimal Bandara', email: 'nimal@hostel.com', phone: '+94723344556', course: 'BSc Physics & Electronics', year: 4, roomId: 'r5', userId: null, active: true, preference: { ac: false, studyHours: 'quiet', lifestyle: 'early-bird' } },
  ]);

  // Fees
  setAll(KEYS.FEES, [
    { id: 'f1', studentId: 's1', month: 'June 2026', amount: 12500, status: 'paid', paidDate: '2026-06-05', receiptNo: 'RCP-80121' },
    { id: 'f2', studentId: 's1', month: 'July 2026', amount: 12500, status: 'pending', paidDate: null, receiptNo: null },
    { id: 'f3', studentId: 's2', month: 'June 2026', amount: 10000, status: 'paid', paidDate: '2026-06-07', receiptNo: 'RCP-80135' },
    { id: 'f4', studentId: 's2', month: 'July 2026', amount: 10000, status: 'overdue', paidDate: null, receiptNo: null },
    { id: 'f5', studentId: 's3', month: 'July 2026', amount: 10000, status: 'pending', paidDate: null, receiptNo: null },
    { id: 'f6', studentId: 's4', month: 'July 2026', amount: 10000, status: 'paid', paidDate: '2026-07-01', receiptNo: 'RCP-80189' },
    { id: 'f7', studentId: 's5', month: 'July 2026', amount: 10000, status: 'paid', paidDate: '2026-07-02', receiptNo: 'RCP-80190' },
  ]);

  // Leave Requests
  const today = new Date();
  const fmt = (d) => d.toISOString().split('T')[0];
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  setAll(KEYS.LEAVE, [
    { id: 'l1', studentId: 's1', fromDate: fmt(addDays(today, 2)), toDate: fmt(addDays(today, 4)), reason: 'Attending cousin sister\'s wedding in Kandy', status: 'approved', submittedAt: fmt(today), wardenNote: 'Approved. Carry your hostel ID.' },
    { id: 'l2', studentId: 's1', fromDate: fmt(addDays(today, 10)), toDate: fmt(addDays(today, 12)), reason: 'Dentist medical appointment', status: 'pending', submittedAt: fmt(today), wardenNote: '' },
    { id: 'l3', studentId: 's2', fromDate: fmt(addDays(today, 1)), toDate: fmt(addDays(today, 2)), reason: 'Study group preparation for semester finals', status: 'pending', submittedAt: fmt(today), wardenNote: '' },
    { id: 'l4', studentId: 's3', fromDate: fmt(addDays(today, -5)), toDate: fmt(addDays(today, -3)), reason: 'Traveling home for weekend', status: 'rejected', submittedAt: fmt(addDays(today, -6)), wardenNote: 'Attendance is too low for permission' },
  ]);

  // Complaints (With historic records for Maintenance Prediction)
  setAll(KEYS.COMPLAINTS, [
    { id: 'c1', studentId: 's1', category: 'Electricity', description: 'Ceiling fan regulator sparks and does not change speeds', status: 'resolved', submittedAt: '2026-04-12', assignedTo: 'Maintenance Staff', resolvedAt: '2026-04-13' },
    { id: 'c2', studentId: 's1', category: 'Water', description: 'Leaking tap in toilet room 101 flooding the floor washroom area', status: 'resolved', submittedAt: '2026-05-18', assignedTo: 'Plumbing Staff', resolvedAt: '2026-05-20' },
    { id: 'c3', studentId: 's1', category: 'Electricity', description: 'Air conditioner in Room 101 makes high screeching sound and cooling fails', status: 'in-progress', submittedAt: '2026-07-01', assignedTo: 'Warden nishad', resolvedAt: null },
    { id: 'c4', studentId: 's2', category: 'Internet', description: 'WiFi connection speed dropping to under 1Mbps in block A room 102', status: 'pending', submittedAt: '2026-07-02', assignedTo: null, resolvedAt: null },
    { id: 'c5', studentId: 's5', category: 'Water', description: 'C-block 3rd floor washing machine outlet drain pipe blocked', status: 'resolved', submittedAt: '2026-06-10', assignedTo: 'Warden Desk', resolvedAt: '2026-06-12' },
  ]);

  // Attendance
  const attendance = [];
  ['s1', 's2', 's3', 's4', 's5'].forEach(sid => {
    for (let i = 29; i >= 0; i--) {
      const d = addDays(today, -i);
      const dayOfWeek = d.getDay();
      if (dayOfWeek === 0) continue; // Skip Sundays
      attendance.push({
        id: `att-${sid}-${fmt(d)}`,
        studentId: sid,
        date: fmt(d),
        status: Math.random() > 0.12 ? 'present' : 'absent',
      });
    }
  });
  setAll(KEYS.ATTENDANCE, attendance);

  // Visitors
  setAll(KEYS.VISITORS, [
    { id: 'v1', visitorName: 'Lalith Perera', visitingStudentId: 's1', purpose: 'Delivering books and medicines', entryTime: '2026-07-01 10:15', exitTime: '2026-07-01 11:30', loggedBy: 'u4' },
    { id: 'v2', visitorName: 'Sunil Fernando', visitingStudentId: 's2', purpose: 'Laptops delivery agent courier', entryTime: '2026-07-02 09:00', exitTime: '2026-07-02 09:12', loggedBy: 'u4' },
    { id: 'v3', visitorName: 'Chathura Jayasena', visitingStudentId: 's3', purpose: 'Relative visiting town hostel', entryTime: '2026-07-02 14:00', exitTime: null, loggedBy: 'u4' },
  ]);

  // Notice board
  setAll(KEYS.NOTICES, [
    { id: 'n_board_1', title: 'Semester Semester Fees Payment Due', content: 'All students are reminded to settle July semester hostel dues before 10th of July. Failure to comply will lead to Rs. 500 late penalty charges.', author: 'Admin Principal', date: '2026-07-01', priority: 'high' },
    { id: 'n_board_2', title: 'Hostel Maintenance Shutdown of Water Tank', content: 'Water supply to A & B blocks will remain suspended on Saturday 4th of July from 8:00 AM to 12:00 PM due to clean-up maintenance of primary roof storage tanks.', author: 'Warden Nishad', date: '2026-07-02', priority: 'medium' },
    { id: 'n_board_3', title: 'WiFi Speed Upgrade across A&B blocks', content: 'New 200Mbps fiber internet routers have been setup on Block A and Block B hallways. Enjoy seamless online learning services.', author: 'System Administrator', date: '2026-06-30', priority: 'low' },
  ]);

  // Email and SMS Logs (Simulating recruiter dashboard notification records)
  setAll(KEYS.EMAIL_SMS_LOGS, [
    { id: 'log_1', type: 'Email', recipient: 'sandun@hostel.com', subject: 'Hostel Payment Receipt Successful', body: 'Receipt No: RCP-80121. Payment received: Rs. 12,500.00 for June 2026 dues.', status: 'Sent', timestamp: '2026-06-05 10:20 AM' },
    { id: 'log_2', type: 'SMS', recipient: '+94771234567', subject: 'Emergency Alert', body: 'July Fee record generated. Please view payment options inside dashboard.', status: 'Sent', timestamp: '2026-07-02 08:30 AM' },
    { id: 'log_3', type: 'Email', recipient: 'warden@hostel.com', subject: 'Warden Task Notification: Leave Pending Approval', body: 'Student Sandun Perera has applied for leave from 2026-07-04. Please review.', status: 'Sent', timestamp: '2026-07-02 11:00 AM' }
  ]);

  // Notifications
  setAll(KEYS.NOTIFICATIONS, [
    { id: 'n1', userId: 'u2', message: 'Your leave request (L1) has been approved', type: 'success', read: false, createdAt: '2026-07-01' },
    { id: 'n2', userId: 'u2', message: 'July 2026 fee is due. Please pay by July 10.', type: 'warning', read: false, createdAt: '2026-07-02' },
    { id: 'n3', userId: 'u4', message: 'New leave request from Sandun Perera', type: 'info', read: false, createdAt: '2026-07-02' },
    { id: 'n4', userId: 'u4', message: 'New leave request from Amal Fernando', type: 'info', read: false, createdAt: '2026-07-02' },
    { id: 'n5', userId: 'u1', message: 'Complaint C3 pending admin review', type: 'info', read: false, createdAt: '2026-07-02' },
  ]);

  localStorage.setItem('hms_seeded_v2', '1');
};

export const resetData = () => {
  // Clear every HMS key including the seeded flag
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith('hms_')) localStorage.removeItem(key);
  });
  // Re-run seed to restore factory defaults
  seedData();
};

// Hard wipe: zeros every table across the entire system.
// Keeps hms_seeded_v2 so seedData() doesn't re-populate on reload.
// Preserves only the default login accounts so admin can still log in.
export const clearAllData = () => {
  // Default accounts preserved so login still works after wipe
  const defaultUsers = [
    { id: 'u1', name: 'Admin Administrator', email: 'admin@hostel.com', password: 'admin123', role: 'admin', linkedStudentId: null },
    { id: 'u2', name: 'Sandun Perera', email: 'sandun@hostel.com', password: 'student123', role: 'student', linkedStudentId: null },
    { id: 'u3', name: 'Amal Fernando', email: 'amal@hostel.com', password: 'student123', role: 'student', linkedStudentId: null },
    { id: 'u4', name: 'Warden Wickramashinghe', email: 'warden@hostel.com', password: 'warden123', role: 'warden', linkedStudentId: null },
    { id: 'u5', name: 'Parent Silva', email: 'parent@hostel.com', password: 'parent123', role: 'parent', linkedStudentId: null },
    { id: 'u6', name: 'Priya Kumari', email: 'priya@hostel.com', password: 'student123', role: 'student', linkedStudentId: null },
  ];

  // Zero out every data table
  const dataTables = [
    KEYS.ROOMS, KEYS.STUDENTS, KEYS.FEES,
    KEYS.LEAVE, KEYS.COMPLAINTS, KEYS.ATTENDANCE,
    KEYS.VISITORS, KEYS.NOTIFICATIONS, KEYS.NOTICES,
    KEYS.EMAIL_SMS_LOGS,
  ];
  dataTables.forEach(k => localStorage.setItem(k, '[]'));

  // Reset users to default accounts (no linked students)
  localStorage.setItem(KEYS.USERS, JSON.stringify(defaultUsers));

  // Mark as seeded so seedData() does NOT re-run on reload
  localStorage.setItem('hms_seeded_v2', '1');

  // Clear runtime flags
  localStorage.removeItem('hms_sos_active');
  localStorage.setItem(KEYS.HOSTEL_BRANCH, 'Colombo');
};

export const pushNotification = (userId, message, type = 'info') => {
  addItem(KEYS.NOTIFICATIONS, {
    id: 'n' + Date.now(),
    userId,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString().split('T')[0],
  });
};

export const logFakeEmailSMS = (type, recipient, subject, body) => {
  addItem(KEYS.EMAIL_SMS_LOGS, {
    id: 'log_' + Date.now(),
    type,
    recipient,
    subject,
    body,
    status: 'Sent',
    timestamp: new Date().toLocaleString('en-US', { hour12: true, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  });
};
