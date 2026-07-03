import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAll, updateItem, KEYS, pushNotification } from '../../utils/storage';
import toast from 'react-hot-toast';

const statusBadge = s => ({ paid: 'badge-success', pending: 'badge-warning', overdue: 'badge-danger' }[s] || 'badge-neutral');

export default function FeePayment() {
    const { user } = useAuth();
    const student = getAll(KEYS.STUDENTS).find(s => s.id === user.linkedStudentId);
    const [fees, setFees] = useState(() => getAll(KEYS.FEES).filter(f => f.studentId === student?.id));
    const [receipt, setReceipt] = useState(null);

    const reload = () => setFees(getAll(KEYS.FEES).filter(f => f.studentId === student?.id));

    const handlePay = (fee) => {
        const rcpt = `RCP-${Date.now().toString().slice(-6)}`;
        updateItem(KEYS.FEES, fee.id, { status: 'paid', paidDate: new Date().toISOString().split('T')[0], receiptNo: rcpt });
        getAll(KEYS.USERS).filter(u => u.role === 'admin').forEach(a => pushNotification(a.id, `${student.name} paid ${fee.month} fee (Rs. ${fee.amount})`, 'success'));
        pushNotification(user.id, `Payment successful: ${fee.month} fee (Rs. ${fee.amount}) paid. Receipt: ${rcpt}`, 'success');
        getAll(KEYS.USERS).filter(u => u.role === 'parent' && u.linkedStudentId === student.id).forEach(p =>
            pushNotification(p.id, `${student.name}'s payment of Rs. ${fee.amount} for ${fee.month} is successful. Receipt: ${rcpt}`, 'success')
        );
        toast.success('Payment successful!');
        setReceipt({ ...fee, paidDate: new Date().toISOString().split('T')[0], receiptNo: rcpt, studentName: student.name });
        reload();
    };

    return (
        <div>
            <div className="page-header"><h1>Fee Payment</h1><p>View and pay your hostel fees</p></div>

            {receipt && (
                <div className="card mb-6" style={{ background: 'linear-gradient(135deg,rgba(16,185,129,0.1),rgba(16,185,129,0.03))', border: '1px solid rgba(16,185,129,0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--success)', marginBottom: 8 }}>✅ Payment Receipt</div>
                            <div style={{ fontSize: '.875rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <div><strong>Receipt No:</strong> {receipt.receiptNo}</div>
                                <div><strong>Student:</strong> {receipt.studentName}</div>
                                <div><strong>Month:</strong> {receipt.month}</div>
                                <div><strong>Amount:</strong> Rs. {receipt.amount?.toLocaleString()}</div>
                                <div><strong>Date:</strong> {receipt.paidDate}</div>
                            </div>
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={() => setReceipt(null)}>×</button>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {fees.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-3)', padding: 40 }}>No fee records found.</div>}
                {[...fees].sort((a, b) => b.month.localeCompare(a.month)).map(f => (
                    <div className="card" key={f.id}>
                        <div className="flex flex-between items-center">
                            <div>
                                <div style={{ fontWeight: 700 }}>{f.month}</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: f.status === 'paid' ? 'var(--success)' : 'var(--warning)', marginTop: 4 }}>Rs. {f.amount.toLocaleString()}</div>
                                {f.paidDate && <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginTop: 4 }}>Paid on {f.paidDate} · {f.receiptNo}</div>}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                                <span className={`badge ${statusBadge(f.status)}`}>{f.status}</span>
                                {f.status !== 'paid' && (
                                    <button className="btn btn-success btn-sm" onClick={() => handlePay(f)}>Pay Now →</button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
