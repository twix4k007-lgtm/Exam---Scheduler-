import React from 'react';
import { FiPlus, FiX, FiBook, FiMapPin, FiClock, FiUsers } from 'react-icons/fi';

function DataTable({ id, headers, data, setData, rowTemplate, renderRow }) {
  const addRow = () => setData([...data, { ...rowTemplate }]);
  const removeRow = (idx) => setData(data.filter((_, i) => i !== idx));
  const updateRow = (idx, field, value) => {
    const updated = [...data];
    updated[idx] = { ...updated[idx], [field]: value };
    setData(updated);
  };

  return (
    <div className="table-wrapper">
      <table id={id}>
        <thead>
          <tr>
            {headers.map(h => <th key={h}>{h}</th>)}
            <th style={{ width: 40 }}></th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              {renderRow(row, idx, updateRow)}
              <td>
                <button className="del-btn" onClick={() => removeRow(idx)}>
                  <FiX />
                </button>
              </td>
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={headers.length + 1} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                No data. Click "Add Row" to begin.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <div style={{ padding: '8px 12px', borderTop: '1px solid var(--border)' }}>
        <button className="btn btn-sm" onClick={addRow}>
          <FiPlus /> Add Row
        </button>
      </div>
    </div>
  );
}

export default function DataEntry({ courses, setCourses, rooms, setRooms, slots, setSlots, enrollments, setEnrollments }) {
  return (
    <>
      {/* Courses */}
      <div className="data-section">
        <div className="data-section-header">
          <div>
            <div className="data-section-title"><FiBook /> Courses</div>
            <div className="data-section-subtitle">Course ID, name, and enrolled student count</div>
          </div>
          <span className="badge badge-ok">{courses.length} entries</span>
        </div>
        <DataTable
          id="tableCourses"
          headers={['Course ID', 'Course Name', 'Enrolled']}
          data={courses}
          setData={setCourses}
          rowTemplate={{ id: '', name: '', enrolled: 0 }}
          renderRow={(row, idx, update) => (
            <>
              <td><input value={row.id} placeholder="CS101" onChange={e => update(idx, 'id', e.target.value)} /></td>
              <td><input value={row.name} placeholder="Intro to CS" onChange={e => update(idx, 'name', e.target.value)} /></td>
              <td><input type="number" value={row.enrolled || ''} placeholder="60" min="1" onChange={e => update(idx, 'enrolled', parseInt(e.target.value) || 0)} /></td>
            </>
          )}
        />
      </div>

      {/* Rooms */}
      <div className="data-section">
        <div className="data-section-header">
          <div>
            <div className="data-section-title"><FiMapPin /> Rooms</div>
            <div className="data-section-subtitle">Room ID, name, and seating capacity</div>
          </div>
          <span className="badge badge-ok">{rooms.length} entries</span>
        </div>
        <DataTable
          id="tableRooms"
          headers={['Room ID', 'Room Name', 'Capacity']}
          data={rooms}
          setData={setRooms}
          rowTemplate={{ id: '', name: '', capacity: 0 }}
          renderRow={(row, idx, update) => (
            <>
              <td><input value={row.id} placeholder="R1" onChange={e => update(idx, 'id', e.target.value)} /></td>
              <td><input value={row.name} placeholder="Hall A" onChange={e => update(idx, 'name', e.target.value)} /></td>
              <td><input type="number" value={row.capacity || ''} placeholder="120" min="1" onChange={e => update(idx, 'capacity', parseInt(e.target.value) || 0)} /></td>
            </>
          )}
        />
      </div>

      {/* Time Slots */}
      <div className="data-section">
        <div className="data-section-header">
          <div>
            <div className="data-section-title"><FiClock /> Time Slots</div>
            <div className="data-section-subtitle">Slot ID, day, period, and label</div>
          </div>
          <span className="badge badge-ok">{slots.length} entries</span>
        </div>
        <DataTable
          id="tableSlots"
          headers={['Slot ID', 'Day', 'Period', 'Label']}
          data={slots}
          setData={setSlots}
          rowTemplate={{ id: '', day: '', period: '', label: '' }}
          renderRow={(row, idx, update) => (
            <>
              <td><input value={row.id} placeholder="S1" onChange={e => update(idx, 'id', e.target.value)} /></td>
              <td><input value={row.day} placeholder="Monday" onChange={e => update(idx, 'day', e.target.value)} /></td>
              <td><input value={row.period} placeholder="09:00–11:00" onChange={e => update(idx, 'period', e.target.value)} /></td>
              <td><input value={row.label} placeholder="Mon Morning" onChange={e => update(idx, 'label', e.target.value)} /></td>
            </>
          )}
        />
      </div>

      {/* Enrollments */}
      <div className="data-section">
        <div className="data-section-header">
          <div>
            <div className="data-section-title"><FiUsers /> Student Enrollment</div>
            <div className="data-section-subtitle">Student ID and comma-separated course IDs</div>
          </div>
          <span className="badge badge-ok">{enrollments.length} entries</span>
        </div>
        <DataTable
          id="tableEnrollments"
          headers={['Student ID', 'Course IDs']}
          data={enrollments}
          setData={setEnrollments}
          rowTemplate={{ studentId: '', courseIds: [] }}
          renderRow={(row, idx, update) => (
            <>
              <td><input value={row.studentId} placeholder="STU001" onChange={e => update(idx, 'studentId', e.target.value)} /></td>
              <td><input value={Array.isArray(row.courseIds) ? row.courseIds.join(', ') : row.courseIds} placeholder="CS101, MA201"
                onChange={e => update(idx, 'courseIds', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} /></td>
            </>
          )}
        />
      </div>
    </>
  );
}
