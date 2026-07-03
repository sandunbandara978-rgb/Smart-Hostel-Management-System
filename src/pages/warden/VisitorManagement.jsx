import { useState } from 'react';
import { getAll, addItem, updateItem, KEYS, pushNotification } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Plus, X } from 'lucide-react';

export default function VisitorManagement() {
    const { user } = useAuth();
    const students = getAll(KEYS.STUDENTS);
    const [visitors, setVisitors] = useState(() => getAll(KEYS.VISITORS));
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ visitorName: '', visitingStudentId: '', purpose: '' });

    const reload = () => setVisitors(getAll(KEYS.VISITORS));

    const handleLog = (e) => {
        e.preventDefault();
        const now = new Date().toLocaleString('en-GB').replace(',', '');
        addItem(KEYS.VISITORS, { id: `v${Date.now()}`, ...form, entryTime: now, exitTime: null, loggedBy: user.id });

        const student = students.find(s => s.id === form.visitingStudentId);
        if (student && student.userId) {
            pushNotification(student.userId, `Visitor ${form.visitorName} has checked in for you. Purpose: ${form.purpose}`, 'info');
            getAll(KEYS.USERS).filter(u => u.role === 'parent' && u.linkedStudentId === student.id).forEach(p => {
                pushNotification(p.id, `Visitor ${form.visitorName} checked in to visit ${student.name}.`, 'info');
            });
        }

        toast.success('Visitor logged!');
        setShowForm(false); setForm({ visitorName: '', visitingStudentId: '', purpose: '' }); reload();
    };

    const recordExit = (id) => {
        const now = new Date().toLocaleString('en-GB').replace(',', '');
        updateItem(KEYS.VISITORS, id, { exitTime: now });

        const visitor = visitors.find(v => v.id === id);
        if (visitor) {
            const student = students.find(s => s.id === visitor.visitingStudentId);
            if (student && student.userId) {
                pushNotification(student.userId, `Visitor ${visitor.visitorName} has checked out.`, 'info');
                getAll(KEYS.USERS).filter(u => u.role === 'parent' && u.linkedStudentId === student.id).forEach(p => {
                    pushNotification(p.id, `Visitor ${visitor.visitorName} visiting ${student.name} has checked out.`, 'info');
                });
            }
        }

        toast.success('Exit recorded!');
        reload();
    };

    const getStudent = id => students.find(s => s.id === id);

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div><h1>Visitor Management</h1><p>Log and track hostel visitors</p></div>
                <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus />Log Visitor</button>
            </div>

            <div className="card">
                <div className="table-wrapper">
                    <table>
                        <thead><tr><th>Visitor</th><th>Visiting</th><th>Purpose</th><th>Entry</th><th>Exit</th><th>Status</th><th>Action</th></tr></thead>
                        <tbody>
                            {[...visitors].reverse().map(v => (
                                <tr key={v.id}>
                                    <td style={{ fontWeight: 600 }}>{v.visitorName}</td>
                                    <td>{getStudent(v.visitingStudentId)?.name || '—'}</td>
                                    <td style={{ color: 'var(--text-2)' }}>{v.purpose}</td>
                                    <td style={{ fontSize: '.8rem', color: 'var(--text-2)' }}>{v.entryTime}</td>
                                    <td style={{ fontSize: '.8rem', color: 'var(--text-2)' }}>{v.exitTime || '—'}</td>
                                    <td><span className={`badge ${v.exitTime ? 'badge-neutral' : 'badge-success'}`}>{v.exitTime ? 'Exited' : 'Inside'}</span></td>
                                    <td>
                                        {!v.exitTime && <button className="btn btn-warning btn-sm" onClick={() => recordExit(v.id)}>Record Exit</button>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showForm && (
                <div className="modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Log Visitor Entry</h2>
                            <button className="modal-close" onClick={() => setShowForm(false)}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleLog}>
                            <div className="form-group"><label className="form-label">Visitor Name</label><input className="form-input" value={form.visitorName} onChange={e => setForm(f => ({ ...f, visitorName: e.target.value }))} required /></div>
                            <div className="form-group">
                                <label className="form-label">Visiting Student</label>
                                <select className="form-select" value={form.visitingStudentId} onChange={e => setForm(f => ({ ...f, visitingStudentId: e.target.value }))} required>
                                    <option value="">-- Select Student --</option>
                                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group"><label className="form-label">Purpose</label><input className="form-input" value={form.purpose} onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))} placeholder="e.g. Parent visit, Delivery..." required /></div>
                            <button className="btn btn-primary btn-full">Log Entry</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
