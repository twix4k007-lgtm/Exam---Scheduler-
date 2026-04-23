import React, { useRef, useState } from 'react';
import { FiUploadCloud, FiDownload, FiCheck, FiAlertTriangle } from 'react-icons/fi';

export default function FileUpload({ onImport, data, toast }) {
  const fileRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);

  function handleFile(file) {
    if (!file || !file.name.endsWith('.json')) {
      toast('Please upload a .json file', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        // Validate structure
        const valid = json.courses && json.rooms && json.slots && json.enrollments;
        if (!valid) {
          toast('JSON must have: courses, rooms, slots, enrollments', 'error');
          return;
        }
        setPreview({
          courses: json.courses.length,
          rooms: json.rooms.length,
          slots: json.slots.length,
          enrollments: json.enrollments.length,
          data: json
        });
      } catch (err) {
        toast('Invalid JSON file: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  }

  function confirmImport() {
    if (preview) {
      onImport(preview.data);
      toast(`Imported ${preview.courses} courses, ${preview.rooms} rooms, ${preview.slots} slots, ${preview.enrollments} enrollments`, 'success');
      setPreview(null);
    }
  }

  function handleExport() {
    const exportData = {
      courses: data.courses,
      rooms: data.rooms,
      slots: data.slots,
      enrollments: data.enrollments,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'examgrid-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Data exported successfully', 'success');
  }

  function handleTemplateDL() {
    const template = {
      courses: [
        { id: 'CS101', name: 'Intro to CS', enrolled: 80 }
      ],
      rooms: [
        { id: 'R1', name: 'Hall A', capacity: 120 }
      ],
      slots: [
        { id: 'S1', day: 'Monday', period: '09:00-11:00', label: 'Mon Morning' }
      ],
      enrollments: [
        { studentId: 'STU001', courseIds: ['CS101'] }
      ]
    };
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'examgrid-template.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Template downloaded', 'info');
  }

  return (
    <div style={{ marginBottom: 32 }}>
      <div className="btn-group mb-16">
        <button className="btn btn-primary" onClick={() => fileRef.current?.click()}>
          <FiUploadCloud /> Import JSON
        </button>
        <button className="btn" onClick={handleExport}>
          <FiDownload /> Export JSON
        </button>
        <button className="btn" onClick={handleTemplateDL}>
          <FiDownload /> Download Template
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      <div
        className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files[0]);
        }}
        onClick={() => fileRef.current?.click()}
      >
        <div className="upload-zone-icon"><FiUploadCloud /></div>
        <div className="upload-zone-text">Drop your JSON file here or click to browse</div>
        <div className="upload-zone-hint">
          Accepts .json with courses, rooms, slots, and enrollments arrays
        </div>
      </div>

      {preview && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-header">
            <span className="card-title"><FiCheck /> File Preview</span>
            <div className="btn-group" style={{ marginBottom: 0 }}>
              <button className="btn btn-primary btn-sm" onClick={confirmImport}>
                Confirm Import
              </button>
              <button className="btn btn-sm" onClick={() => setPreview(null)}>Cancel</button>
            </div>
          </div>
          <div className="card-body">
            <div className="metrics-row">
              <div className="metric-card">
                <div className="metric-value accent">{preview.courses}</div>
                <div className="metric-label">Courses</div>
              </div>
              <div className="metric-card">
                <div className="metric-value accent">{preview.rooms}</div>
                <div className="metric-label">Rooms</div>
              </div>
              <div className="metric-card">
                <div className="metric-value accent">{preview.slots}</div>
                <div className="metric-label">Slots</div>
              </div>
              <div className="metric-card">
                <div className="metric-value accent">{preview.enrollments}</div>
                <div className="metric-label">Students</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
