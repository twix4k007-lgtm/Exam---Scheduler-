import React from 'react';
import { COURSE_COLORS } from '../utils/helpers';

export default function Timetable({ schedule, courses, slots }) {
  if (!schedule.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">▦</div>
        <div className="empty-state-text">Generate a schedule to view the timetable grid.</div>
      </div>
    );
  }

  const days = [...new Set(slots.map(s => s.day))];
  const periods = [...new Set(slots.map(s => s.period))];

  const slotLookup = {};
  slots.forEach(s => { slotLookup[`${s.day}|${s.period}`] = s.id; });

  const schedLookup = {};
  schedule.forEach(s => {
    if (!schedLookup[s.slotId]) schedLookup[s.slotId] = [];
    schedLookup[s.slotId].push(s);
  });

  const courseColorMap = {};
  courses.forEach((c, i) => {
    courseColorMap[c.id] = COURSE_COLORS[i % COURSE_COLORS.length];
  });

  return (
    <>
      {/* Legend */}
      <div className="legend">
        {schedule.map(s => {
          const clr = courseColorMap[s.courseId];
          if (!clr) return null;
          return (
            <div className="legend-item" key={s.courseId}>
              <div className="legend-swatch" style={{ background: clr.bg, borderColor: clr.border }} />
              {s.courseId}
            </div>
          );
        })}
      </div>

      {/* Grid */}
      <div className="timetable-grid" style={{ gridTemplateColumns: `130px repeat(${periods.length}, 1fr)` }}>
        <div className="tt-header"></div>
        {periods.map(p => <div className="tt-header" key={p}>{p}</div>)}

        {days.map(day => (
          <React.Fragment key={day}>
            <div className="tt-day-label">{day}</div>
            {periods.map(period => {
              const slotId = slotLookup[`${day}|${period}`];
              const entries = slotId ? (schedLookup[slotId] || []) : [];
              return (
                <div className="tt-cell" key={`${day}-${period}`}>
                  {entries.map(entry => {
                    const clr = courseColorMap[entry.courseId] || COURSE_COLORS[0];
                    return (
                      <div
                        key={entry.courseId}
                        className="tt-course-chip"
                        style={{ background: clr.bg, borderLeftColor: clr.border, color: clr.text }}
                      >
                        <strong>{entry.courseId}</strong><br />
                        {entry.roomId} · {entry.enrolled}/{entry.capacity}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
