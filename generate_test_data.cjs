const fs = require('fs');

const NUM_STUDENTS = 500;
const NUM_COURSES = 50;
const COURSES_PER_STUDENT_MIN = 4;
const COURSES_PER_STUDENT_MAX = 6;

// Generate slots
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const periods = ['09:00-11:00', '11:30-13:30', '14:30-16:30'];
const slots = [];
let slotIdCounter = 1;
for (const day of days) {
  for (const period of periods) {
    slots.push({
      id: `S${slotIdCounter}`,
      day,
      period,
      label: `${day.substring(0, 3)} ${period.startsWith('09') ? 'Morning' : period.startsWith('11') ? 'Midday' : 'Afternoon'}`
    });
    slotIdCounter++;
  }
}

// Generate rooms
const roomData = [
  { prefix: 'Hall', count: 5, minCap: 150, maxCap: 300 },
  { prefix: 'Room', count: 15, minCap: 60, maxCap: 120 },
  { prefix: 'Lab', count: 10, minCap: 30, maxCap: 60 }
];
const rooms = [];
let roomIdCounter = 1;
for (const group of roomData) {
  for (let i = 1; i <= group.count; i++) {
    const capacity = Math.floor(Math.random() * (group.maxCap - group.minCap + 1)) + group.minCap;
    rooms.push({
      id: `R${roomIdCounter}`,
      name: `${group.prefix} ${i}`,
      capacity
    });
    roomIdCounter++;
  }
}

// Generate courses
const subjects = ['CS', 'MA', 'PH', 'EE', 'ME', 'CH', 'EC', 'EN', 'HI', 'PY'];
const courses = [];
for (let i = 1; i <= NUM_COURSES; i++) {
  const subj = subjects[Math.floor(Math.random() * subjects.length)];
  const level = (Math.floor(Math.random() * 4) + 1) * 100; // 100, 200, 300, 400
  const id = `${subj}${level + i}`;
  courses.push({
    id,
    name: `${subj} Course ${i}`,
    enrolled: 0 // Will be calculated based on enrollments
  });
}

// Generate enrollments
const enrollments = [];
for (let i = 1; i <= NUM_STUDENTS; i++) {
  const studentId = `STU${String(i).padStart(3, '0')}`;
  const numCourses = Math.floor(Math.random() * (COURSES_PER_STUDENT_MAX - COURSES_PER_STUDENT_MIN + 1)) + COURSES_PER_STUDENT_MIN;
  
  // Randomly select unique courses for this student
  const studentCourses = new Set();
  while (studentCourses.size < numCourses) {
    const randomCourse = courses[Math.floor(Math.random() * courses.length)];
    studentCourses.add(randomCourse.id);
  }
  
  const courseIds = Array.from(studentCourses);
  enrollments.push({ studentId, courseIds });
  
  // Update course enrolled counts
  for (const cid of courseIds) {
    const course = courses.find(c => c.id === cid);
    if (course) {
      course.enrolled++;
    }
  }
}

// Calculate total capacity vs total enrolled for basic sanity check
const totalCapacity = rooms.reduce((sum, r) => sum + r.capacity, 0);
const maxCourseEnrollment = Math.max(...courses.map(c => c.enrolled));
const maxRoomCapacity = Math.max(...rooms.map(r => r.capacity));

console.log(`Generated Data:`);
console.log(`- ${slots.length} Slots`);
console.log(`- ${rooms.length} Rooms (Total Capacity: ${totalCapacity}, Max Room: ${maxRoomCapacity})`);
console.log(`- ${courses.length} Courses (Max Enrollment: ${maxCourseEnrollment})`);
console.log(`- ${enrollments.length} Students`);

const exportData = {
  courses,
  rooms,
  slots,
  enrollments
};

fs.writeFileSync('large-test-data.json', JSON.stringify(exportData, null, 2));
console.log('Saved to large-test-data.json');
