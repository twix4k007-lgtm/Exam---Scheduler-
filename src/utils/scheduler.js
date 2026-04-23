export function runLocalEngine(courses, rooms, slots, enrollments) {
  const courseStudents = {};
  courses.forEach(c => courseStudents[c.id] = []);
  enrollments.forEach(e => {
    e.courseIds.forEach(cid => {
      if (courseStudents[cid]) courseStudents[cid].push(e.studentId);
    });
  });

  const conflictMap = {};
  courses.forEach(c => conflictMap[c.id] = {});
  courses.forEach((c1, i) => {
    courses.forEach((c2, j) => {
      if (j <= i) return;
      const shared = (courseStudents[c1.id] || []).filter(s => (courseStudents[c2.id] || []).includes(s));
      if (shared.length > 0) {
        conflictMap[c1.id][c2.id] = shared.length;
        conflictMap[c2.id][c1.id] = shared.length;
      }
    });
  });

  const sortedCourses = [...courses].sort((a, b) => {
    const degA = Object.keys(conflictMap[a.id] || {}).length;
    const degB = Object.keys(conflictMap[b.id] || {}).length;
    if (degB !== degA) return degB - degA;
    return b.enrolled - a.enrolled;
  });

  const sortedRooms = [...rooms].sort((a, b) => b.capacity - a.capacity);

  const slotAssignments = {};
  slots.forEach(s => slotAssignments[s.id] = []);
  const slotRoomUsed = {};
  const dayCount = {};
  slots.forEach(s => { if (!dayCount[s.day]) dayCount[s.day] = 0; });
  const daySlots = {};
  slots.forEach(s => {
    if (!daySlots[s.day]) daySlots[s.day] = [];
    daySlots[s.day].push(s.id);
  });

  const schedule = [];

  for (const course of sortedCourses) {
    let bestAssignment = null;
    let bestCost = Infinity;

    for (const slot of slots) {
      let overlapPenalty = 0;
      const coursesInSlot = slotAssignments[slot.id];
      for (const assignedCid of coursesInSlot) {
        const shared = conflictMap[course.id][assignedCid] || 0;
        if (shared > 0) overlapPenalty += shared * 100;
      }

      for (const room of sortedRooms) {
        const srKey = `${slot.id}-${room.id}`;
        if (slotRoomUsed[srKey]) continue;

        let capacityPenalty = 0;
        if (room.capacity < course.enrolled) {
          capacityPenalty = (course.enrolled - room.capacity) * 50;
        }

        const wastedCapacity = Math.max(0, room.capacity - course.enrolled);
        const fitPenalty = wastedCapacity * 0.5;

        let b2bPenalty = 0;
        const daySlotsArr = daySlots[slot.day] || [];
        const slotIdx = daySlotsArr.indexOf(slot.id);
        const adjacentSlotIds = [];
        if (slotIdx > 0) adjacentSlotIds.push(daySlotsArr[slotIdx - 1]);
        if (slotIdx < daySlotsArr.length - 1) adjacentSlotIds.push(daySlotsArr[slotIdx + 1]);

        for (const adjSlotId of adjacentSlotIds) {
          const adjCourses = slotAssignments[adjSlotId] || [];
          for (const adjCid of adjCourses) {
            const shared = conflictMap[course.id][adjCid] || 0;
            if (shared > 0) b2bPenalty += shared * 10;
          }
        }

        const dayBalancePenalty = (dayCount[slot.day] || 0) * 3;
        const totalCost = overlapPenalty + capacityPenalty + fitPenalty + b2bPenalty + dayBalancePenalty;

        if (totalCost < bestCost) {
          bestCost = totalCost;
          bestAssignment = { slot, room, overlapPenalty, capacityPenalty };
        }
      }
    }

    if (bestAssignment) {
      const { slot, room, overlapPenalty, capacityPenalty } = bestAssignment;
      let status = 'OK';
      if (overlapPenalty > 0) status = 'CONFLICT';
      else if (capacityPenalty > 0) status = 'WARNING';

      schedule.push({
        courseId: course.id,
        courseName: course.name,
        roomId: room.id,
        roomName: room.name,
        slotId: slot.id,
        day: slot.day,
        period: slot.period,
        label: slot.label,
        enrolled: course.enrolled,
        capacity: room.capacity,
        status
      });

      slotAssignments[slot.id].push(course.id);
      slotRoomUsed[`${slot.id}-${room.id}`] = course.id;
      dayCount[slot.day] = (dayCount[slot.day] || 0) + 1;
    }
  }

  return schedule;
}
