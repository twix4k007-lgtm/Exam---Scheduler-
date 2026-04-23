import React, { useState, useCallback } from 'react';
import { FiDatabase, FiZap, FiShield, FiLayers, FiGrid, FiBarChart2, FiPrinter, FiDownload } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import DataEntry from './components/DataEntry';
import FileUpload from './components/FileUpload';
import Validation from './components/Validation';
import Evaluate from './components/Evaluate';
import Timetable from './components/Timetable';
import Analytics from './components/Analytics';
import { runLocalEngine } from './utils/scheduler';
import { sampleCourses, sampleRooms, sampleSlots, sampleEnrollments } from './utils/sampleData';
import { exportToCSV, downloadFile } from './utils/helpers';

const TABS = [
  { id: 'data-entry', label: 'Data Entry', icon: <FiDatabase /> },
  { id: 'generate', label: 'Generate', icon: <FiZap /> },
  { id: 'validation', label: 'Validation', icon: <FiShield /> },
  { id: 'analytics', label: 'Analytics', icon: <FiBarChart2 /> },
  { id: 'evaluate', label: 'Evaluate', icon: <FiLayers /> },
  { id: 'timetable', label: 'Timetable', icon: <FiGrid /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('data-entry');
  const [courses, setCourses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [slots, setSlots] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [versions, setVersions] = useState([]);
  const [versionCounter, setVersionCounter] = useState(0);
  const [status, setStatus] = useState({ type: '', text: 'Ready. Click "Generate Schedule" to begin.' });
  const [toasts, setToasts] = useState([]);
  const [generating, setGenerating] = useState(false);

  const toast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  function loadSample() {
    setCourses([...sampleCourses]);
    setRooms([...sampleRooms]);
    setSlots([...sampleSlots]);
    setEnrollments(sampleEnrollments.map(e => ({ ...e, courseIds: [...e.courseIds] })));
    toast('Sample data loaded with 15 courses, 8 rooms, 15 slots, 30 students', 'success');
  }

  function clearAll() {
    setCourses([]); setRooms([]); setSlots([]); setEnrollments([]);
    setSchedule([]);
    toast('All data cleared', 'info');
  }

  function handleImport(data) {
    setCourses(data.courses || []);
    setRooms(data.rooms || []);
    setSlots(data.slots || []);
    setEnrollments(data.enrollments || []);
  }

  async function generateSchedule() {
    const validCourses = courses.filter(c => c.id);
    const validRooms = rooms.filter(r => r.id);
    const validSlots = slots.filter(s => s.id);

    if (!validCourses.length || !validRooms.length || !validSlots.length) {
      setStatus({ type: 'error', text: 'Missing data. Please fill in courses, rooms, and time slots.' });
      toast('Missing required data', 'error');
      return;
    }

    setGenerating(true);
    setStatus({ type: 'active', text: 'Initializing scheduling engine...' });

    // Small delay for UI feedback
    await new Promise(r => setTimeout(r, 400));
    setStatus({ type: 'active', text: 'Building conflict graph and optimizing...' });
    await new Promise(r => setTimeout(r, 300));

    const validEnrollments = enrollments.filter(e => e.studentId);
    const result = runLocalEngine(validCourses, validRooms, validSlots, validEnrollments);

    setSchedule(result);
    setGenerating(false);

    const conflicts = result.filter(s => s.status === 'CONFLICT').length;
    const warnings = result.filter(s => s.status === 'WARNING').length;

    setStatus({
      type: 'active',
      text: `Schedule generated ✓ — ${result.length} exams assigned. ${conflicts} conflicts, ${warnings} warnings.`
    });
    toast(`Schedule generated: ${result.length} exams`, 'success');
  }

  function clearSchedule() {
    setSchedule([]);
    setStatus({ type: '', text: 'Ready. Click "Generate Schedule" to begin.' });
  }

  function handleCSVExport() {
    if (!schedule.length) { toast('No schedule to export', 'error'); return; }
    const csv = exportToCSV(schedule);
    downloadFile(csv, 'examgrid-schedule.csv', 'text/csv');
    toast('CSV exported', 'success');
  }

  return (
    <>
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-icon">▦</div>
            Exam<span>Grid</span>
          </div>
          <div className="header-actions">
            <button className="btn btn-sm" onClick={handleCSVExport}>
              <FiDownload /> CSV
            </button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="tab-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {/* DATA ENTRY TAB */}
            {activeTab === 'data-entry' && (
              <>
                <div className="section-header">
                  <h2>Data Entry</h2>
                  <p className="section-desc">Define courses, rooms, time slots, and student enrollment. Upload a JSON file or use sample data.</p>
                </div>

                <div className="btn-group mb-24">
                  <button className="btn btn-primary" onClick={loadSample}><FiZap /> Load Sample Data</button>
                  <button className="btn btn-danger" onClick={clearAll}>Clear All</button>
                </div>

                <FileUpload
                  onImport={handleImport}
                  data={{ courses, rooms, slots, enrollments }}
                  toast={toast}
                />

                <DataEntry
                  courses={courses} setCourses={setCourses}
                  rooms={rooms} setRooms={setRooms}
                  slots={slots} setSlots={setSlots}
                  enrollments={enrollments} setEnrollments={setEnrollments}
                />
              </>
            )}

            {/* GENERATE TAB */}
            {activeTab === 'generate' && (
              <>
                <div className="section-header">
                  <h2>Generate Schedule</h2>
                  <p className="section-desc">Run the constraint-based scheduling engine to produce an optimized exam timetable.</p>
                </div>

                <div className="btn-group mb-16">
                  <button className="btn btn-primary" onClick={generateSchedule} disabled={generating}>
                    {generating ? <><span className="spinner" /> Generating...</> : <><FiZap /> Generate Schedule</>}
                  </button>
                  <button className="btn" onClick={clearSchedule}>Clear Schedule</button>
                </div>

                <div className="status-bar">
                  <div className={`status-dot ${status.type}`} />
                  <span>{status.text}</span>
                </div>

                {schedule.length > 0 ? (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Course</th><th>Room</th><th>Day</th><th>Time Slot</th>
                          <th>Enrolled</th><th>Capacity</th><th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schedule.map((s, i) => (
                          <tr key={i}>
                            <td>{s.courseId} — {s.courseName}</td>
                            <td>{s.roomId} — {s.roomName}</td>
                            <td>{s.day}</td>
                            <td>{s.period}</td>
                            <td>{s.enrolled}</td>
                            <td>{s.capacity}</td>
                            <td>
                              <span className={`badge ${s.status === 'OK' ? 'badge-ok' : s.status === 'WARNING' ? 'badge-warning' : 'badge-conflict'}`}>
                                {s.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-state-icon">◫</div>
                    <div className="empty-state-text">No schedule generated yet.</div>
                  </div>
                )}
              </>
            )}

            {/* VALIDATION TAB */}
            {activeTab === 'validation' && (
              <>
                <div className="section-header">
                  <h2>Validation</h2>
                  <p className="section-desc">Analyze the schedule for constraint violations including overlaps, capacity issues, and back-to-back conflicts.</p>
                </div>
                <Validation schedule={schedule} enrollments={enrollments} courses={courses} slots={slots} toast={toast} />
              </>
            )}

            {/* ANALYTICS TAB */}
            {activeTab === 'analytics' && (
              <>
                <div className="section-header">
                  <h2>Analytics</h2>
                  <p className="section-desc">Visual insights and statistics about your exam schedule distribution and resource utilization.</p>
                </div>
                <Analytics schedule={schedule} courses={courses} slots={slots} rooms={rooms} enrollments={enrollments} />
              </>
            )}

            {/* EVALUATE TAB */}
            {activeTab === 'evaluate' && (
              <>
                <div className="section-header">
                  <h2>Evaluate</h2>
                  <p className="section-desc">Save and compare multiple schedule versions. Lower score = better schedule.</p>
                </div>
                <Evaluate
                  schedule={schedule} enrollments={enrollments} courses={courses} slots={slots}
                  versions={versions} setVersions={setVersions}
                  versionCounter={versionCounter} setVersionCounter={setVersionCounter}
                  setSchedule={setSchedule} toast={toast} setActiveTab={setActiveTab}
                />
              </>
            )}

            {/* TIMETABLE TAB */}
            {activeTab === 'timetable' && (
              <>
                <div className="section-header">
                  <h2>Timetable</h2>
                  <p className="section-desc">Visual grid layout of scheduled exams by day and time period.</p>
                </div>
                <div className="btn-group mb-16 no-print">
                  <button className="btn btn-primary" onClick={() => window.print()}><FiPrinter /> Print Timetable</button>
                  <button className="btn" onClick={handleCSVExport}><FiDownload /> Export CSV</button>
                </div>
                <Timetable schedule={schedule} courses={courses} slots={slots} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Toast Container */}
      <div className="toast-container">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              className={`toast toast-${t.type}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.25 }}
            >
              {t.type === 'success' && '✓'}
              {t.type === 'error' && '✕'}
              {t.type === 'info' && 'ℹ'}
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
