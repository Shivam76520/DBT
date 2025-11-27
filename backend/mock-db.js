// Mock in-memory database for demo (no MongoDB required)

// In-memory data stores
const students = [];
const otpSessions = [];

// Pre-populate with demo student
students.push({
  _id: 'student-1',
  name: 'Shivam Upadhyay',
  collegeId: '2408410100057',
  password: '97929048',
  aadhaar: '836050061335',
  fatherName: 'Pravesh Upadhyay',
  fatherAadhaar: '999988887777',
  mobile: '9792904832',
  linkedWithBank: true,
  dbtEnabled: true,
  schoolId: 'SCH1'
});

// Pre-populate with demo parent
students.push({
  _id: 'parent-1',
  name: 'Ramesh Sharma',
  mobile: '9792904832',
  aadhaar: '999988887777',
  linkedWithBank: true,
  children: ['student-1']
});

// Pre-store demo OTP session so user doesn't have to wait for SMS
const demoOtpSession = {
  sessionId: 'demo-session-1',
  identifier: '9792904832',
  role: 'parent',
  code: '998469',
  attempts: 0,
  expiresAt: new Date(Date.now() + 5*60*1000),
  cooldownUntil: null,
  used: false
};
otpSessions.push(demoOtpSession);

// Student operations
function findStudentById(id) {
  return students.find(s => s._id === id);
}

function findStudentByQuery(query) {
  // Support finding by collegeId, aadhaar, _id, or mobile
  return students.find(s => 
    s.collegeId === query ||
    s.aadhaar === query ||
    s._id === query ||
    s.mobile === query
  );
}

function getAllStudents() {
  return students;
}

function addStudent(student) {
  students.push(student);
  return student;
}

// OTP Session operations
function createOtpSession(sessionId, identifier, role, code, expiresAt) {
  const session = {
    sessionId,
    identifier,
    role,
    code,
    attempts: 0,
    expiresAt,
    cooldownUntil: null,
    used: false
  };
  otpSessions.push(session);
  return session;
}

function findOtpSession(sessionId) {
  return otpSessions.find(s => s.sessionId === sessionId);
}

function updateOtpSession(sessionId, updates) {
  const session = findOtpSession(sessionId);
  if (session) {
    Object.assign(session, updates);
  }
  return session;
}

module.exports = {
  students: {
    findOne: (query) => findStudentByQuery(query),
    findById: (id) => findStudentById(id),
    find: () => getAllStudents(),
    create: (data) => addStudent(data)
  },
  otpSessions: {
    findOne: (query) => otpSessions.find(s => 
      (query.sessionId && s.sessionId === query.sessionId) ||
      (query.identifier && s.identifier === query.identifier)
    ),
    create: (data) => createOtpSession(
      data.sessionId,
      data.identifier,
      data.role,
      data.code,
      data.expiresAt
    ),
    findOneAndUpdate: (query, updates) => {
      const session = otpSessions.find(s => 
        (query.sessionId && s.sessionId === query.sessionId)
      );
      if (session) {
        Object.assign(session, updates);
      }
      return session;
    }
  }
};
