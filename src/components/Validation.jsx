import React from 'react';
import { FiAlertTriangle, FiCheckCircle, FiAlertCircle, FiDownload } from 'react-icons/fi';
import { validate, generateConflictReport } from '../utils/validator';
import { downloadFile } from '../utils/helpers';

export default function Validation({ schedule, enrollments, courses, slots, toast }) {
  if (!schedule.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">✓</div>
        <div className="empty-state-text">Generate a schedule first, then validate.</div>
      </div>
    );
  }

  const results = validate(schedule, enrollments, courses, slots);
  const ov = results.overlaps.length;
  const cv = results.capacityViolations.length;
  const bb = results.backToBack.length;
  const total = ov + cv + bb;

  function exportReport() {
    const report = generateConflictReport(results);
    downloadFile(report, 'examgrid-conflict-report.txt');
    toast('Conflict report exported', 'success');
  }

  return (
    <>
      <div className="btn-group mb-24">
        <button className="btn" onClick={exportReport}>
          <FiDownload /> Export Conflict Report
        </button>
      </div>

      <div className="metrics-row">
        <div className="metric-card">
          <div className={`metric-value ${ov > 0 ? 'danger' : 'success'}`}>{ov}</div>
          <div className="metric-label">Student Overlaps</div>
        </div>
        <div className="metric-card">
          <div className={`metric-value ${cv > 0 ? 'danger' : 'success'}`}>{cv}</div>
          <div className="metric-label">Capacity Violations</div>
        </div>
        <div className="metric-card">
          <div className={`metric-value ${bb > 0 ? 'warning' : 'success'}`}>{bb}</div>
          <div className="metric-label">Back-to-Back</div>
        </div>
        <div className="metric-card">
          <div className={`metric-value ${total > 0 ? 'danger' : 'success'}`}>{total}</div>
          <div className="metric-label">Total Issues</div>
        </div>
      </div>

      {/* Overlaps */}
      <ExpandSection
        title={`Student Overlap Violations (${ov})`}
        badge={ov > 0 ? 'CONFLICT' : 'OK'}
        badgeClass={ov > 0 ? 'badge-conflict' : 'badge-ok'}
        defaultOpen={ov > 0}
      >
        {ov > 0 ? (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead><tr><th>Student</th><th>Course 1</th><th>Course 2</th><th>Slot</th></tr></thead>
              <tbody>
                {results.overlaps.map((o, i) => (
                  <tr key={i}><td>{o.studentId}</td><td>{o.course1}</td><td>{o.course2}</td><td>{o.slotId}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <FiCheckCircle style={{ marginRight: 6 }} /> No student overlap violations detected.
          </div>
        )}
      </ExpandSection>

      {/* Capacity */}
      <ExpandSection
        title={`Room Capacity Violations (${cv})`}
        badge={cv > 0 ? 'CONFLICT' : 'OK'}
        badgeClass={cv > 0 ? 'badge-conflict' : 'badge-ok'}
        defaultOpen={cv > 0}
      >
        {cv > 0 ? (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead><tr><th>Course</th><th>Room</th><th>Enrolled</th><th>Capacity</th><th>Overflow</th></tr></thead>
              <tbody>
                {results.capacityViolations.map((v, i) => (
                  <tr key={i}><td>{v.courseId}</td><td>{v.roomId}</td><td>{v.enrolled}</td><td>{v.capacity}</td>
                  <td><span className="badge badge-conflict">+{v.overflow}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <FiCheckCircle style={{ marginRight: 6 }} /> No capacity violations detected.
          </div>
        )}
      </ExpandSection>

      {/* Back-to-Back */}
      <ExpandSection
        title={`Back-to-Back Exams (${bb})`}
        badge={bb > 0 ? 'WARNING' : 'OK'}
        badgeClass={bb > 0 ? 'badge-warning' : 'badge-ok'}
        defaultOpen={bb > 0}
      >
        {bb > 0 ? (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead><tr><th>Student</th><th>Course 1</th><th>Course 2</th><th>Day</th></tr></thead>
              <tbody>
                {results.backToBack.map((b, i) => (
                  <tr key={i}><td>{b.studentId}</td><td>{b.course1}</td><td>{b.course2}</td><td>{b.day}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <FiCheckCircle style={{ marginRight: 6 }} /> No back-to-back exam issues detected.
          </div>
        )}
      </ExpandSection>
    </>
  );
}

function ExpandSection({ title, badge, badgeClass, defaultOpen, children }) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div className={`expand-section ${open ? 'open' : ''}`}>
      <div className="expand-header" onClick={() => setOpen(!open)}>
        <span><span className={`badge ${badgeClass}`}>{badge}</span> &nbsp;{title}</span>
        <span className="expand-icon">▸</span>
      </div>
      <div className="expand-body">{children}</div>
    </div>
  );
}
