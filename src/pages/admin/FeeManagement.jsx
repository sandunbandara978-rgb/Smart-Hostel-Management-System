import { useState } from 'react';
import { getAll, updateItem, addItem, KEYS, pushNotification } from '../../utils/storage';
import toast from 'react-hot-toast';
import { Plus, Bell, X } from 'lucide-react';

const statusBadge = s => ({ paid: 'badge-success', pending: 'badge-warning', overdue: 'badge-danger' }[s] || 'badge-neutral');

export default function FeeManagement() {
    const [fees, setFees] = useState(() => getAll(KEYS.FEES));
    const [students] = useState(() => getAll(KEYS.STUDENTS));
    const [showAdd, setShowAdd] = useState(false);
    const [form, setForm] = useState({ studentId: '', month: '', amount: 8500 });

    const reload = () => setFees(getAll(KEYS.FEES));
    const getStudent = (id) => students.find(s => s.id === id);

    const handleAddFee = (e) => {
        e.preventDefault();
        addItem(KEYS.FEES, { id: `f${Date.now()}`, studentId: form.studentId, month: form.month, amount: Number(form.amount), status: 'pending', paidDate: null, receiptNo: null });
        toast.success('Fee record added!');
        setShowAdd(false); setForm({ studentId: '', month: '', amount: 8500 }); reload();
    };

    const sendReminder = (fee) => {
        const st = getStudent(fee.studentId);
        if (!st || !st.userId) { toast('Student has no linked account', { icon: 'ℹ️' }); return; }
        pushNotification(st.userId, `Reminder: ${fee.month} fee of Rs. ${fee.amount} is ${fee.status}. Please pay soon.`, 'warning');
        toast.success('Reminder sent!');
    };

    const markPaid = (fee) => {
        const rcpt = `RCP-${Date.now().toString().slice(-5)}`;
        updateItem(KEYS.FEES, fee.id, { status: 'paid', paidDate: new Date().toISOString().split('T')[0], receiptNo: rcpt });
        const st = getStudent(fee.studentId);
        if (st?.userId) pushNotification(st.userId, `Payment of Rs. ${fee.amount} for ${fee.month} confirmed. Receipt: ${rcpt}`, 'success');
        toast.success('Marked as paid!');
        reload();
    };

    const totalPaid = fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0);
    const totalPending = fees.filter(f => f.status !== 'paid').reduce((s, f) => s + f.amount, 0);

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div><h1>Fee Management</h1><p>Track and manage hostel fee payments</p></div>
                <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus />Add Fee</button>
            </div>

            <div className="grid-2 mb-6">
                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.05))' }}>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginBottom: 6 }}>Total Collected</div>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>Rs. {totalPaid.toLocaleString()}</div>
                </div>
                <div className="card" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))' }}>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginBottom: 6 }}>Total Pending</div>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--warning)' }}>Rs. {totalPending.toLocaleString()}</div>
                </div>
            </div>

            <div className="card">
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr><th>Student</th><th>Month</th><th>Amount</th><th>Status</th><th>Paid Date</th><th>Receipt</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            {fees.map(f => {
                                const st = getStudent(f.studentId);
                                return (
                                    <tr key={f.id}>
                                        <td style={{ fontWeight: 600 }}>{st?.name || '—'}</td>
                                        <td>{f.month}</td>
                                        <td>Rs. {f.amount.toLocaleString()}</td>
                                        <td><span className={`badge ${statusBadge(f.status)}`}>{f.status}</span></td>
                                        <td style={{ color: 'var(--text-2)' }}>{f.paidDate || '—'}</td>
                                        <td style={{ color: 'var(--text-2)' }}>{f.receiptNo || '—'}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                {f.status !== 'paid' && <>
                                                    <button className="btn btn-success btn-sm" onClick={() => markPaid(f)}>Mark Paid</button>
                                                    <button className="btn btn-ghost btn-sm" onClick={() => sendReminder(f)} title="Send Reminder"><Bell size={13} /></button>
                                                </>}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {showAdd && (
                <div className="modal-overlay" onClick={() => setShowAdd(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Add Fee Record</h2>
                            <button className="modal-close" onClick={() => setShowAdd(false)}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleAddFee}>
                            <div className="form-group">
                                <label className="form-label">Student</label>
                                <select className="form-select" value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} required>
                                    <option value="">-- Select --</option>
                                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group"><label className="form-label">Month</label><input className="form-input" value={form.month} onChange={e => setForm(f => ({ ...f, month: e.target.value }))} placeholder="e.g. August 2026" required /></div>
                            <div className="form-group"><label className="form-label">Amount (Rs.)</label><input className="form-input" type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required /></div>
                            <button className="btn btn-primary btn-full">Add Fee</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
