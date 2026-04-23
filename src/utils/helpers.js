export const COURSE_COLORS = [
  { bg: '#1e3a5f', border: '#60a5fa', text: '#93c5fd' },
  { bg: '#3b1f2b', border: '#f472b6', text: '#f9a8d4' },
  { bg: '#1a3c34', border: '#34d399', text: '#6ee7b7' },
  { bg: '#3d2e0a', border: '#fbbf24', text: '#fcd34d' },
  { bg: '#2d1b4e', border: '#a78bfa', text: '#c4b5fd' },
  { bg: '#1e3a3a', border: '#2dd4bf', text: '#5eead4' },
  { bg: '#3b1a1a', border: '#f87171', text: '#fca5a5' },
  { bg: '#1a2e1a', border: '#4ade80', text: '#86efac' },
  { bg: '#2e2e1a', border: '#facc15', text: '#fde047' },
  { bg: '#1a1a3b', border: '#818cf8', text: '#a5b4fc' },
  { bg: '#2e1a2e', border: '#e879f9', text: '#f0abfc' },
  { bg: '#1a2e2e', border: '#22d3ee', text: '#67e8f9' },
  { bg: '#3b2e1a', border: '#fb923c', text: '#fdba74' },
  { bg: '#1a1a2e', border: '#6366f1', text: '#a5b4fc' },
  { bg: '#2e3b1a', border: '#a3e635', text: '#bef264' },
];

export function downloadFile(content, filename, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function exportToCSV(schedule) {
  let csv = 'Course ID,Course Name,Room ID,Room Name,Day,Period,Enrolled,Capacity,Status\n';
  schedule.forEach(s => {
    csv += `"${s.courseId}","${s.courseName}","${s.roomId}","${s.roomName}","${s.day}","${s.period}",${s.enrolled},${s.capacity},"${s.status}"\n`;
  });
  return csv;
}
