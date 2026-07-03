import { useState } from 'react';
import { getAll, setAll, KEYS } from '../../utils/storage';
import toast from 'react-hot-toast';

export default function AttendanceManagement() {
    const students = getAll(KEYS.STUDENTS);
    const today = new Date().toISOString().split('T')[0];
    const [date, setDate] = useState(today);

    const getAtt = () => getAll(KEYS.ATTENDANCE);

    const buildMap = (d) => {
        const map = {};
        getAtt().filter(a => a.date === d).forEach(a => { map[a.studentId] = a.status; });
        return map;
    };

    const [attMap, setAttMap] = useState(() => buildMap(today));

    const loadDate = (d) => { setDate(d); setAttMap(buildMap(d)); };

    const mark = (studentId, status) => {
        const all = getAtt();
        const existing = all.find(a => a.studentId === studentId && a.date === date);
        let updated;
        if (existing) {
            updated = all.map(a => a.id === existing.id ? { ...a, status } : a);
        } else {
            updated = [...all, { id: `att-${studentId}-${date}-${Date.now()}`, studentId, date, status }];
        }
        setAll(KEYS.ATTENDANCE, updated);
        setAttMap(prev => ({ ...prev, [studentId]: status }));
    };

    const markAllPresent = () => {
        const all = getAtt().filter(a => a.date !== date);
        const newRecs = students.map(s => ({ id: `att-${s.id}-${date}`, studentId: s.id, date, status: 'present' }));
        setAll(KEYS.ATTENDANCE, [...all, ...newRecs]);
        const map = {};
        students.forEach(s => { map[s.id] = 'present'; });
        setAttMap(map);
        toast.success('All marked as present!');
    };

    const presentCount = Object.values(attMap).filter(v => v === 'present').length;
    const absentCount = Object.values(attMap).filter(v => v === 'absent').length;

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div><h1>Attendance Management</h1><p>Mark daily hostel attendance</p></div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <input className="form-input" type="date" value={date} onChange={e => loadDate(e.target.value)} style={{ width: 160 }} />
                    <button className="btn btn-success" onClick={markAllPresent}>Mark All Present</button>
                </div>
            </div>

            <div className="grid-3 mb-6">
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--success)' }}>{presentCount}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem' }}>Present</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--danger)' }}>{absentCount}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem' }}>Absent</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{students.length - presentCount - absentCount}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem' }}>Unmarked</div>
                </div>
            </div>

            <div className="card">
                <div className="table-wrapper">
                    <table>
                        <thead><tr><th>Student</th><th>Course</th><th>Room</th><th>Status</th><th>Mark</th></tr></thead>
                        <tbody>
                            {students.map(s => {
                                const rooms = getAll(KEYS.ROOMS);
                                const room = rooms.find(r => r.id === s.roomId);
                                const status = attMap[s.id];
                                return (
                                    <tr key={s.id}>
                                        <td style={{ fontWeight: 600 }}>{s.name}</td>
                                        <td style={{ color: 'var(--text-2)' }}>{s.course}</td>
                                        <td>{room ? `${room.block}-${room.number}` : '—'}</td>
                                        <td>
                                            {status
                                                ? <span className={`badge ${status === 'present' ? 'badge-success' : 'badge-danger'}`}>{status}</span>
                                                : <span className="badge badge-neutral">Unmarked</span>}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <button className={`btn btn-sm ${status === 'present' ? 'btn-success' : 'btn-ghost'}`} onClick={() => mark(s.id, 'present')}>P</button>
                                                <button className={`btn btn-sm ${status === 'absent' ? 'btn-danger' : 'btn-ghost'}`} onClick={() => mark(s.id, 'absent')}>A</button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
