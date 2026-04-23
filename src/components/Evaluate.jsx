import React from 'react';
import { validate } from '../utils/validator';
import { FiSave, FiTrash2, FiDownload } from 'react-icons/fi';

export default function Evaluate({ schedule, enrollments, courses, slots, versions, setVersions, versionCounter, setVersionCounter, setSchedule, toast, setActiveTab }) {

  function saveVersion() {
    if (!schedule.length) { toast('No schedule to save.', 'error'); return; }
    const results = validate(schedule, enrollments, courses, slots);
    const newCount = versionCounter + 1;
    setVersionCounter(newCount);

    const conflicts = results.overlaps.length;
    const violations = results.capacityViolations.length;
    const b2b = results.backToBack.length;
    const score = (conflicts * 10) + (violations * 8) + (b2b * 2);

    const totalCapacity = schedule.reduce((sum, s) => sum + s.capacity, 0);
    const totalEnrolled = schedule.reduce((sum, s) => sum + s.enrolled, 0);
    const utilization = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;

    setVersions([...versions, {
      id: newCount,
      name: `Version ${newCount}`,
      timestamp: new Date().toLocaleString(),
      schedule: JSON.parse(JSON.stringify(schedule)),
      conflicts, violations, b2b, utilization, score
    }]);
    toast(`Version ${newCount} saved (score: ${score})`, 'success');
  }

  function loadVersion(id) {
    const v = versions.find(v => v.id === id);
    if (!v) return;
    setSchedule(JSON.parse(JSON.stringify(v.schedule)));
    setActiveTab('generate');
    toast(`Loaded ${v.name}`, 'info');
  }

  const bestScore = versions.length ? Math.min(...versions.map(v => v.score)) : 0;

  return (
    <>
      <div className="btn-group mb-24">
        <button className="btn btn-primary" onClick={saveVersion}>
          <FiSave /> Save Current Schedule
        </button>
        <button className="btn btn-danger" onClick={() => { setVersions([]); setVersionCounter(0); }}>
          <FiTrash2 /> Clear All Versions
        </button>
      </div>

      {versions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">◰</div>
          <div className="empty-state-text">Save schedule versions to compare them.</div>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Version</th><th>Timestamp</th><th>Conflicts</th><th>Violations</th>
                  <th>Back-to-Back</th><th>Utilization</th><th>Score</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {versions.map(v => {
                  const isBest = v.score === bestScore;
                  return (
                    <tr key={v.id} className={isBest ? 'version-best' : ''}>
                      <td>
                        <strong>{v.name}</strong>
                        {isBest && <> <span className="badge badge-ok">BEST</span></>}
                      </td>
                      <td>{v.timestamp}</td>
                      <td>{v.conflicts}</td>
                      <td>{v.violations}</td>
                      <td>{v.b2b}</td>
                      <td>{v.utilization}%</td>
                      <td><strong>{v.score}</strong></td>
                      <td>
                        <button className="btn btn-sm" onClick={() => loadVersion(v.id)}>Load</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 10 }}>
            Score = (conflicts × 10) + (violations × 8) + (back-to-back × 2) — Lower is better.
          </p>
        </>
      )}
    </>
  );
}
