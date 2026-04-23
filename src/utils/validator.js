export function validate(schedule, enrollments, courses, slots) {
  const overlaps = [];
  const capacityViolations = [];
  const backToBack = [];

  const courseSlot = {};
  schedule.forEach(s => {
    courseSlot[s.courseId] = s.slotId;
  });

  const daySlots = {};
  slots.forEach(s => {
    if (!daySlots[s.day]) daySlots[s.day] = [];
    daySlots[s.day].push(s.id);
  });

  const slotDay = {};
  slots.forEach(s => slotDay[s.id] = s.day);

  // Student Overlap Detection
  enrollments.forEach(enrollment => {
    const studentCourses = enrollment.courseIds.filter(cid => courseSlot[cid]);
    for (let i = 0; i < studentCourses.length; i++) {
      for (let j = i + 1; j < studentCourses.length; j++) {
        if (courseSlot[studentCourses[i]] === courseSlot[studentCourses[j]]) {
          overlaps.push({
            studentId: enrollment.studentId,
            course1: studentCourses[i],
            course2: studentCourses[j],
            slotId: courseSlot[studentCourses[i]]
          });
        }
      }
    }
  });

  // Room Capacity Violations
  schedule.forEach(s => {
    if (s.enrolled > s.capacity) {
      capacityViolations.push({
        courseId: s.courseId,
        roomId: s.roomId,
        enrolled: s.enrolled,
        capacity: s.capacity,
        overflow: s.enrolled - s.capacity
      });
    }
  });

  // Back-to-Back Detection
  enrollments.forEach(enrollment => {
    const studentCourses = enrollment.courseIds.filter(cid => courseSlot[cid]);
    for (let i = 0; i < studentCourses.length; i++) {
      for (let j = i + 1; j < studentCourses.length; j++) {
        const s1 = courseSlot[studentCourses[i]];
        const s2 = courseSlot[studentCourses[j]];
        const day1 = slotDay[s1];
        const day2 = slotDay[s2];
        if (day1 !== day2) continue;

        const daySlotsArr = daySlots[day1] || [];
        const idx1 = daySlotsArr.indexOf(s1);
        const idx2 = daySlotsArr.indexOf(s2);
        if (Math.abs(idx1 - idx2) === 1) {
          backToBack.push({
            studentId: enrollment.studentId,
            course1: studentCourses[i],
            course2: studentCourses[j],
            day: day1
          });
        }
      }
    }
  });

  const dedup = (arr, keyFn) => {
    const seen = new Set();
    return arr.filter(item => {
      const key = keyFn(item);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  return {
    overlaps: dedup(overlaps, o => `${o.course1}-${o.course2}-${o.slotId}-${o.studentId}`),
    capacityViolations,
    backToBack: dedup(backToBack, b => `${b.course1}-${b.course2}-${b.day}-${b.studentId}`)
  };
}

export function generateConflictReport(results) {
  let report = `EXAMGRID — CONFLICT REPORT\nGenerated: ${new Date().toLocaleString()}\n${'='.repeat(50)}\n\n`;
  report += `SUMMARY\n-------\nStudent Overlaps: ${results.overlaps.length}\nCapacity Violations: ${results.capacityViolations.length}\nBack-to-Back Exams: ${results.backToBack.length}\n\n`;

  if (results.overlaps.length) {
    report += `STUDENT OVERLAPS\n----------------\n`;
    results.overlaps.forEach(o => report += `  ${o.studentId}: ${o.course1} & ${o.course2} @ ${o.slotId}\n`);
    report += '\n';
  }
  if (results.capacityViolations.length) {
    report += `CAPACITY VIOLATIONS\n-------------------\n`;
    results.capacityViolations.forEach(v => report += `  ${v.courseId} in ${v.roomId}: ${v.enrolled}/${v.capacity} (+${v.overflow})\n`);
    report += '\n';
  }
  if (results.backToBack.length) {
    report += `BACK-TO-BACK EXAMS\n------------------\n`;
    results.backToBack.forEach(b => report += `  ${b.studentId}: ${b.course1} & ${b.course2} on ${b.day}\n`);
    report += '\n';
  }
  return report;
}
