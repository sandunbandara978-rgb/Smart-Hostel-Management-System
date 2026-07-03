import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAll, addItem, KEYS, pushNotification } from '../../utils/storage';
import toast from 'react-hot-toast';
import { Plus, X } from 'lucide-react';

const statusBadge = s => ({ resolved: 'badge-success', 'in-progress': 'badge-info', pending: 'badge-warning' }[s] || 'badge-neutral');
const categories = ['Maintenance', 'Food', 'Internet', 'Water', 'Electricity', 'Security', 'Other'];

export default function Complaints() {
    const { user } = useAuth();
    const student = getAll(KEYS.STUDENTS).find(s => s.id === user.linkedStudentId);
    const [complaints, setComplaints] = useState(() => getAll(KEYS.COMPLAINTS).filter(c => c.studentId === student?.id));
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ category: categories[0], description: '' });

    const reload = () => setComplaints(getAll(KEYS.COMPLAINTS).filter(c => c.studentId === student?.id));

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!student) { toast.error('Student not found'); return; }
        const id = `c${Date.now()}`;
        addItem(KEYS.COMPLAINTS, { id, studentId: student.id, ...form, status: 'pending', submittedAt: new Date().toISOString().split('T')[0], assignedTo: null, resolvedAt: null });
        getAll(KEYS.USERS).filter(u => u.role === 'warden' || u.role === 'admin').forEach(u =>
            pushNotification(u.id, `New complaint from ${student.name}: ${form.category}`, 'info')
        );
        pushNotification(user.id, `Your complaint (${form.category}) was submitted successfully.`, 'success');
        getAll(KEYS.USERS).filter(u => u.role === 'parent' && u.linkedStudentId === student.id).forEach(p =>
            pushNotification(p.id, `${student.name} submitted a complaint: ${form.category}`, 'info')
        );
        toast.success('Complaint submitted!');
        setShowForm(false); setForm({ category: categories[0], description: '' }); reload();
    };

    const stepColor = { pending: 'var(--warning)', 'in-progress': 'var(--accent)', resolved: 'var(--success)' };

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div><h1>Complaints</h1><p>Submit and track your complaints</p></div>
                <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus />New Complaint</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {complaints.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-3)', padding: 40 }}>No complaints submitted yet.</div>}
                {[...complaints].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).map(c => (
                    <div className="card" key={c.id}>
                        <div className="flex flex-between items-center mb-4">
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                <span className="badge badge-info">{c.category}</span>
                                <span style={{ color: 'var(--text-2)', fontSize: '.78rem' }}>Submitted {c.submittedAt}</span>
                            </div>
                            <span className={`badge ${statusBadge(c.status)}`}>{c.status}</span>
                        </div>
                        <div style={{ fontSize: '.875rem' }}>{c.description}</div>
                        {c.assignedTo && <div style={{ marginTop: 8, fontSize: '.78rem', color: 'var(--text-2)' }}>Assigned to: {c.assignedTo}</div>}
                        {c.resolvedAt && <div style={{ marginTop: 4, fontSize: '.78rem', color: 'var(--success)' }}>✅ Resolved on {c.resolvedAt}</div>}

                        {/* Status steps */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12 }}>
                            {['pending', 'in-progress', 'resolved'].map((step, i) => {
                                const steps = ['pending', 'in-progress', 'resolved'];
                                const current = steps.indexOf(c.status);
                                const isActive = i <= current;
                                return (
                                    <div key={step} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                                        <div style={{ width: '100%', height: 4, background: isActive ? stepColor[c.status] : 'var(--bg-3)', borderRadius: 99, transition: 'background 0.3s' }} />
                                        {i < 2 && <div style={{ width: 8 }} />}
                                    </div>
                                );
                            })}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                            {['Submitted', 'In Progress', 'Resolved'].map((l, i) => (
                                <span key={l} style={{ fontSize: '.65rem', color: 'var(--text-3)' }}>{l}</span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {showForm && (
                <div className="modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Submit Complaint</h2>
                            <button className="modal-close" onClick={() => setShowForm(false)}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                                    {categories.map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the issue in detail..." required />
                            </div>
                            <button className="btn btn-primary btn-full">Submit Complaint</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
