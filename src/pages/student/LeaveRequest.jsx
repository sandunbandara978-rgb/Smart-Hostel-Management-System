import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAll, addItem, KEYS, pushNotification } from '../../utils/storage';
import toast from 'react-hot-toast';
import { Plus, X } from 'lucide-react';

const statusBadge = s => ({ approved: 'badge-success', rejected: 'badge-danger', pending: 'badge-warning' }[s] || 'badge-neutral');

export default function LeaveRequest() {
    const { user } = useAuth();
    const student = getAll(KEYS.STUDENTS).find(s => s.id === user.linkedStudentId);
    const [leaves, setLeaves] = useState(() => getAll(KEYS.LEAVE).filter(l => l.studentId === student?.id));
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ fromDate: '', toDate: '', reason: '' });

    const reload = () => setLeaves(getAll(KEYS.LEAVE).filter(l => l.studentId === student?.id));

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!student) { toast.error('Student not found'); return; }
        if (new Date(form.toDate) < new Date(form.fromDate)) { toast.error('To date must be after from date'); return; }
        addItem(KEYS.LEAVE, { id: `l${Date.now()}`, studentId: student.id, ...form, status: 'pending', submittedAt: new Date().toISOString().split('T')[0], wardenNote: '' });
        getAll(KEYS.USERS).filter(u => u.role === 'warden').forEach(w => pushNotification(w.id, `New leave request from ${student.name}`, 'info'));
        pushNotification(user.id, `Your leave request (${form.reason}) was submitted successfully.`, 'success');
        getAll(KEYS.USERS).filter(u => u.role === 'parent' && u.linkedStudentId === student.id).forEach(p =>
            pushNotification(p.id, `${student.name} submitted a leave request: ${form.reason}`, 'info')
        );
        toast.success('Leave request submitted!');
        setShowForm(false); setForm({ fromDate: '', toDate: '', reason: '' }); reload();
    };

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div><h1>Leave Requests</h1><p>Submit and track your leave applications</p></div>
                <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus />New Request</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {leaves.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-3)', padding: 40 }}>No leave requests yet. Click "New Request" to submit one.</div>}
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

            {showForm && (
                <div className="modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>New Leave Request</h2>
                            <button className="modal-close" onClick={() => setShowForm(false)}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="grid-2">
                                <div className="form-group"><label className="form-label">From Date</label><input className="form-input" type="date" value={form.fromDate} onChange={e => setForm(f => ({ ...f, fromDate: e.target.value }))} required /></div>
                                <div className="form-group"><label className="form-label">To Date</label><input className="form-input" type="date" value={form.toDate} onChange={e => setForm(f => ({ ...f, toDate: e.target.value }))} required /></div>
                            </div>
                            <div className="form-group"><label className="form-label">Reason</label><textarea className="form-textarea" value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} placeholder="Explain your reason..." required /></div>
                            <button className="btn btn-primary btn-full">Submit Request</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
