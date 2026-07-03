import { useState } from 'react';
import { getAll, updateItem, KEYS, pushNotification } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const statusBadge = s => ({ resolved: 'badge-success', 'in-progress': 'badge-info', pending: 'badge-warning' }[s] || 'badge-neutral');

export default function ComplaintHandling() {
    const { currentBranch } = useAuth();
    const [complaints, setComplaints] = useState(() => getAll(KEYS.COMPLAINTS));
    const allStudents = getAll(KEYS.STUDENTS); // full list — used for name lookups
    const branchStudentIds = allStudents
        .filter(s => s.branch === currentBranch)
        .map(s => s.id);

    const reload = () => setComplaints(getAll(KEYS.COMPLAINTS));
    const getStudent = id => allStudents.find(s => s.id === id); // search all, not branch-filtered

    const assign = (c, assignedTo) => {
        updateItem(KEYS.COMPLAINTS, c.id, { status: 'in-progress', assignedTo });
        const st = getStudent(c.studentId);
        if (st?.userId) pushNotification(st.userId, `Your complaint (${c.category}) is now in-progress. Assigned to ${assignedTo}.`, 'info');
        toast.success('Complaint assigned!');
        reload();
    };

    const resolve = (c) => {
        const today = new Date().toISOString().split('T')[0];
        updateItem(KEYS.COMPLAINTS, c.id, { status: 'resolved', resolvedAt: today });
        const st = getStudent(c.studentId);
        if (st?.userId) pushNotification(st.userId, `Your complaint (${c.category}) has been resolved!`, 'success');
        toast.success('Complaint resolved!');
        reload();
    };

    const branchComplaints = complaints.filter(c => branchStudentIds.includes(c.studentId));
    const pending = branchComplaints.filter(c => c.status === 'pending');
    const inProgress = branchComplaints.filter(c => c.status === 'in-progress');
    const resolved = branchComplaints.filter(c => c.status === 'resolved');

    const Section = ({ title, items }) => items.length === 0 ? null : (
        <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '.85rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>{title} ({items.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map(c => {
                    const st = getStudent(c.studentId);
                    return (
                        <div className="card" key={c.id}>
                            <div className="flex flex-between items-center mb-3">
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                    <span className="badge badge-info">{c.category}</span>
                                    <span style={{ fontWeight: 600, fontSize: '.875rem' }}>{st?.name}</span>
                                </div>
                                <span className={`badge ${statusBadge(c.status)}`}>{c.status}</span>
                            </div>
                            <p style={{ fontSize: '.875rem', color: 'var(--text-2)', marginBottom: 10 }}>{c.description}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '.75rem', color: 'var(--text-3)' }}>Submitted {c.submittedAt}</span>
                                <div style={{ display: 'flex', gap: 6 }}>
                                    {c.status === 'pending' && <>
                                        <button className="btn btn-ghost btn-sm" onClick={() => assign(c, 'Maintenance Staff')}>Assign Maint.</button>
                                        <button className="btn btn-ghost btn-sm" onClick={() => assign(c, 'Warden')}>Assign Self</button>
                                    </>}
                                    {c.status === 'in-progress' && (
                                        <button className="btn btn-success btn-sm" onClick={() => resolve(c)}>Mark Resolved</button>
                                    )}
                                    {c.resolvedAt && <span style={{ fontSize: '.75rem', color: 'var(--success)' }}>✅ {c.resolvedAt}</span>}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header"><h1>Complaint Handling</h1><p>Manage and resolve student complaints</p></div>
            {branchComplaints.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-3)', padding: 40 }}>No complaints recorded.</div>}
            <Section title="PENDING" items={pending} />
            <Section title="IN PROGRESS" items={inProgress} />
            <Section title="RESOLVED" items={resolved} />
        </div>
    );
}
