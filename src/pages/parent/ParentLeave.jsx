import { useAuth } from '../../contexts/AuthContext';
import { getAll, KEYS } from '../../utils/storage';

const statusBadge = s => ({ approved: 'badge-success', rejected: 'badge-danger', pending: 'badge-warning' }[s] || 'badge-neutral');

export default function ParentLeave() {
    const { user } = useAuth();
    const student = getAll(KEYS.STUDENTS).find(s => s.id === user.linkedStudentId);
    const leaves = getAll(KEYS.LEAVE).filter(l => l.studentId === student?.id);

    return (
        <div>
            <div className="page-header"><h1>Leave History (View Only)</h1><p>{student?.name}'s leave applications</p></div>
            <div className="grid-3 mb-6">
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--success)' }}>{leaves.filter(l => l.status === 'approved').length}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem' }}>Approved</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--warning)' }}>{leaves.filter(l => l.status === 'pending').length}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem' }}>Pending</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--danger)' }}>{leaves.filter(l => l.status === 'rejected').length}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem' }}>Rejected</div>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {leaves.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-3)', padding: 40 }}>No leave requests found.</div>}
                {[...leaves].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).map(l => (
                    <div className="card" key={l.id}>
                        <div className="flex flex-between items-center">
                            <div>
                                <div style={{ fontWeight: 700 }}>{l.reason}</div>
                                <div style={{ color: 'var(--text-2)', fontSize: '.82rem', marginTop: 4 }}>📅 {l.fromDate} → {l.toDate} · Submitted {l.submittedAt}</div>
                                {l.wardenNote && <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginTop: 6, fontStyle: 'italic' }}>Warden: "{l.wardenNote}"</div>}
                            </div>
                            <span className={`badge ${statusBadge(l.status)}`}>{l.status}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
