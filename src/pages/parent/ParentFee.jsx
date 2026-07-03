import { useAuth } from '../../contexts/AuthContext';
import { getAll, KEYS } from '../../utils/storage';

const statusBadge = s => ({ paid: 'badge-success', pending: 'badge-warning', overdue: 'badge-danger' }[s] || 'badge-neutral');

export default function ParentFee() {
    const { user } = useAuth();
    const student = getAll(KEYS.STUDENTS).find(s => s.id === user.linkedStudentId);
    const fees = getAll(KEYS.FEES).filter(f => f.studentId === student?.id);

    const totalPaid = fees.filter(f => f.status === 'paid').reduce((t, f) => t + f.amount, 0);
    const totalPending = fees.filter(f => f.status !== 'paid').reduce((t, f) => t + f.amount, 0);

    return (
        <div>
            <div className="page-header"><h1>Fee Status (View Only)</h1><p>{student?.name}'s fee payment records</p></div>
            <div className="grid-2 mb-6">
                <div className="card" style={{ background: 'linear-gradient(135deg,rgba(16,185,129,0.1),rgba(16,185,129,0.03))' }}>
                    <div style={{ fontSize: '.8rem', color: 'var(--text-2)', marginBottom: 6 }}>Total Paid</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--success)' }}>Rs. {totalPaid.toLocaleString()}</div>
                </div>
                <div className="card" style={{ background: 'linear-gradient(135deg,rgba(245,158,11,0.1),rgba(245,158,11,0.03))' }}>
                    <div style={{ fontSize: '.8rem', color: 'var(--text-2)', marginBottom: 6 }}>Total Pending</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--warning)' }}>Rs. {totalPending.toLocaleString()}</div>
                </div>
            </div>

            <div className="card">
                <div className="table-wrapper">
                    <table>
                        <thead><tr><th>Month</th><th>Amount</th><th>Status</th><th>Paid Date</th><th>Receipt</th></tr></thead>
                        <tbody>
                            {[...fees].sort((a, b) => b.month.localeCompare(a.month)).map(f => (
                                <tr key={f.id}>
                                    <td style={{ fontWeight: 600 }}>{f.month}</td>
                                    <td>Rs. {f.amount.toLocaleString()}</td>
                                    <td><span className={`badge ${statusBadge(f.status)}`}>{f.status}</span></td>
                                    <td style={{ color: 'var(--text-2)' }}>{f.paidDate || '—'}</td>
                                    <td style={{ color: 'var(--text-2)' }}>{f.receiptNo || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
