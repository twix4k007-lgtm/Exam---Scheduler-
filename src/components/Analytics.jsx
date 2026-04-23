import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { validate } from '../utils/validator';

const COLORS = ['#7c5cfc', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#8b5cf6'];

export default function Analytics({ schedule, courses, slots, rooms, enrollments }) {
  if (!schedule.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📊</div>
        <div className="empty-state-text">Generate a schedule to view analytics.</div>
      </div>
    );
  }

  const results = validate(schedule, enrollments, courses, slots);

  // Exams per day
  const dayMap = {};
  schedule.forEach(s => { dayMap[s.day] = (dayMap[s.day] || 0) + 1; });
  const dayData = Object.entries(dayMap).map(([day, count]) => ({ day, exams: count }));

  // Room utilization
  const roomUtil = schedule.map(s => ({
    room: s.roomId,
    utilization: Math.round((s.enrolled / s.capacity) * 100),
    enrolled: s.enrolled,
    capacity: s.capacity
  }));

  // Status distribution
  const statusMap = { OK: 0, WARNING: 0, CONFLICT: 0 };
  schedule.forEach(s => { statusMap[s.status] = (statusMap[s.status] || 0) + 1; });
  const statusData = Object.entries(statusMap).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }));
  const statusColors = { OK: '#22c55e', WARNING: '#f59e0b', CONFLICT: '#ef4444' };

  // Overall stats
  const totalEnrolled = schedule.reduce((s, x) => s + x.enrolled, 0);
  const totalCapacity = schedule.reduce((s, x) => s + x.capacity, 0);
  const avgUtil = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;
  const uniqueDays = new Set(schedule.map(s => s.day)).size;
  const uniqueRooms = new Set(schedule.map(s => s.roomId)).size;

  const tooltipStyle = {
    contentStyle: { background: '#1a1a26', border: '1px solid #2a2a38', borderRadius: 8, fontSize: '0.8rem' },
    labelStyle: { color: '#9896a8' },
  };

  return (
    <>
      <div className="metrics-row mb-24">
        <div className="metric-card">
          <div className="metric-value accent">{schedule.length}</div>
          <div className="metric-label">Exams Scheduled</div>
        </div>
        <div className="metric-card">
          <div className="metric-value accent">{uniqueDays}</div>
          <div className="metric-label">Days Used</div>
        </div>
        <div className="metric-card">
          <div className="metric-value accent">{uniqueRooms}</div>
          <div className="metric-label">Rooms Used</div>
        </div>
        <div className="metric-card">
          <div className={`metric-value ${avgUtil > 85 ? 'success' : avgUtil > 60 ? 'warning' : 'danger'}`}>{avgUtil}%</div>
          <div className="metric-label">Avg Utilization</div>
        </div>
        <div className="metric-card">
          <div className={`metric-value ${results.overlaps.length > 0 ? 'danger' : 'success'}`}>{results.overlaps.length}</div>
          <div className="metric-label">Conflicts</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 16 }}>
        {/* Exams per Day */}
        <div className="chart-container">
          <div className="chart-title">📅 Exams Per Day</div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dayData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" />
              <XAxis dataKey="day" tick={{ fill: '#9896a8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#9896a8', fontSize: 12 }} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="exams" fill="#7c5cfc" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="chart-container">
          <div className="chart-title">🎯 Status Distribution</div>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={statusColors[entry.name] || COLORS[i]} />
                ))}
              </Pie>
              <Tooltip {...tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Room Utilization */}
        <div className="chart-container" style={{ gridColumn: '1 / -1' }}>
          <div className="chart-title">🏫 Room Utilization (%)</div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={roomUtil}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" />
              <XAxis dataKey="room" tick={{ fill: '#9896a8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#9896a8', fontSize: 12 }} domain={[0, 120]} />
              <Tooltip {...tooltipStyle} formatter={(val) => `${val}%`} />
              <Bar dataKey="utilization" radius={[4, 4, 0, 0]}>
                {roomUtil.map((entry, i) => (
                  <Cell key={i} fill={entry.utilization > 100 ? '#ef4444' : entry.utilization > 80 ? '#22c55e' : '#f59e0b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
