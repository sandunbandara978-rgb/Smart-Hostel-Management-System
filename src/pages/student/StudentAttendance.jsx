import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAll, KEYS } from '../../utils/storage';

export default function StudentAttendance() {
    const { user } = useAuth();
    const student = getAll(KEYS.STUDENTS).find(s => s.id === user.linkedStudentId);
    const attendance = getAll(KEYS.ATTENDANCE).filter(a => a.studentId === student?.id);

    const today = new Date();
    const [viewMonth, setViewMonth] = useState({ year: today.getFullYear(), month: today.getMonth() });

    const monthStart = new Date(viewMonth.year, viewMonth.month, 1);
    const monthEnd = new Date(viewMonth.year, viewMonth.month + 1, 0);
    const daysInMonth = monthEnd.getDate();
    const startDay = monthStart.getDay();

    const monthRecords = {};
    attendance.filter(a => {
        const d = new Date(a.date);
        return d.getFullYear() === viewMonth.year && d.getMonth() === viewMonth.month;
    }).forEach(a => { monthRecords[a.date] = a.status; });

    const present = Object.values(monthRecords).filter(v => v === 'present').length;
    const absent = Object.values(monthRecords).filter(v => v === 'absent').length;
    const total = Object.keys(monthRecords).length;
    const pct = total ? Math.round((present / total) * 100) : 0;

    const prevMonth = () => setViewMonth(v => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 });
    const nextMonth = () => setViewMonth(v => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 });
    const monthName = new Date(viewMonth.year, viewMonth.month, 1).toLocaleString('default', { month: 'long', year: 'numeric' });

    const cells = [];
    for (let i = 0; i < startDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${viewMonth.year}-${String(viewMonth.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        cells.push({ d, dateStr, status: monthRecords[dateStr] });
    }

    return (
        <div>
            <div className="page-header"><h1>Attendance</h1><p>Your daily attendance record</p></div>

            {/* Summary */}
            <div className="grid-3 mb-6">
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>{present}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginTop: 4 }}>Days Present</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--danger)' }}>{absent}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginTop: 4 }}>Days Absent</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: pct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{pct}%</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginTop: 4 }}>Attendance Rate</div>
                </div>
            </div>

            {/* Calendar */}
            <div className="card">
                <div className="flex flex-between items-center mb-4">
                    <button className="btn btn-ghost btn-sm" onClick={prevMonth}>‹ Prev</button>
                    <span style={{ fontWeight: 700 }}>{monthName}</span>
                    <button className="btn btn-ghost btn-sm" onClick={nextMonth}>Next ›</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 8 }}>
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <div key={i} style={{ textAlign: 'center', fontSize: '.65rem', color: 'var(--text-3)', padding: '4px 0', fontWeight: 700 }}>{d}</div>
                    ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
                    {cells.map((cell, i) => (
                        <div key={i} className={`att-day ${!cell ? 'att-none' : cell.status === 'present' ? 'att-present' : cell.status === 'absent' ? 'att-absent' : 'att-none'}`}>
                            {cell ? cell.d : ''}
                        </div>
                    ))}
                </div>

                <div className="flex gap-4 mt-4" style={{ fontSize: '.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(16,185,129,0.2)', border: '1px solid var(--success)' }} />Present</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(239,68,68,0.15)', border: '1px solid var(--danger)' }} />Absent</div>
                </div>
            </div>
        </div>
    );
}
