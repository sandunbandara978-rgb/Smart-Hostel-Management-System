import { useState } from 'react';
import { getAll, updateItem, KEYS, pushNotification } from '../../utils/storage';
import toast from 'react-hot-toast';

export default function LeaveApproval() {
    const [leaves, setLeaves] = useState(() => getAll(KEYS.LEAVE));
    const allStudents = getAll(KEYS.STUDENTS); // full list — never branch-filtered
    const [note, setNote] = useState({});

    const reload = () => setLeaves(getAll(KEYS.LEAVE));

    const handle = (leave, status) => {
        const wardenNote = note[leave.id] || (status === 'approved' ? 'Approved.' : 'Rejected.');
        updateItem(KEYS.LEAVE, leave.id, { status, wardenNote });
        const st = allStudents.find(s => s.id === leave.studentId);
        if (st?.userId) pushNotification(st.userId, `Your leave request (${leave.reason}) was ${status}. Warden: ${wardenNote}`, status === 'approved' ? 'success' : 'danger');
        toast.success(`Leave ${status}!`);
        reload();
    };

    const getStudent = id => allStudents.find(s => s.id === id);
    const pending = leaves.filter(l => l.status === 'pending');
    const reviewed = leaves.filter(l => l.status !== 'pending');

    const statusBadge = s => ({ approved: 'badge-success', rejected: 'badge-danger', pending: 'badge-warning' }[s]);

    return (
        <div>
            <div className="page-header"><h1>Leave Approval</h1><p>Review and act on student leave requests</p></div>

            {pending.length === 0 && <div className="card mb-6" style={{ textAlign: 'center', color: 'var(--success)', padding: 30 }}>✅ No pending leave requests</div>}

            {pending.length > 0 && <>
                <h2 style={{ fontSize: '.85rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>PENDING ({pending.length})</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    {pending.map(l => {
                        const st = getStudent(l.studentId);
                        return (
                            <div className="card" key={l.id}>
                                <div className="flex flex-between items-center mb-4">
                                    <div>
                                        <div style={{ fontWeight: 700 }}>{st?.name}</div>
                                        <div style={{ color: 'var(--text-2)', fontSize: '.82rem', marginTop: 2 }}>{st?.course} · Year {st?.year}</div>
                                    </div>
                                    <span className="badge badge-warning">Pending</span>
                                </div>
                                <div style={{ fontSize: '.875rem', marginBottom: 8 }}>
                                    <strong>Reason:</strong> {l.reason}<br />
                                    <strong>Dates:</strong> {l.fromDate} → {l.toDate} · <strong>Submitted:</strong> {l.submittedAt}
                                </div>
                                <div className="form-group mb-4">
                                    <label className="form-label">Warden Note</label>
                                    <input className="form-input" placeholder="Optional note..." value={note[l.id] || ''} onChange={e => setNote(n => ({ ...n, [l.id]: e.target.value }))} />
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button className="btn btn-success" onClick={() => handle(l, 'approved')}>✓ Approve</button>
                                    <button className="btn btn-danger" onClick={() => handle(l, 'rejected')}>✕ Reject</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </>}

            {reviewed.length > 0 && <>
                <h2 style={{ fontSize: '.85rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>REVIEWED</h2>
                <div className="card">
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Student</th><th>Reason</th><th>Dates</th><th>Status</th><th>Note</th></tr></thead>
                            <tbody>
                                {reviewed.map(l => {
                                    const st = getStudent(l.studentId);
                                    return (
                                        <tr key={l.id}>
                                            <td style={{ fontWeight: 600 }}>{st?.name}</td>
                                            <td>{l.reason}</td>
                                            <td style={{ fontSize: '.8rem', color: 'var(--text-2)' }}>{l.fromDate} → {l.toDate}</td>
                                            <td><span className={`badge ${statusBadge(l.status)}`}>{l.status}</span></td>
                                            <td style={{ color: 'var(--text-2)', fontSize: '.8rem' }}>{l.wardenNote || '—'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </>}
        </div>
    );
}
