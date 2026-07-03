import { useState } from 'react';
import { getAll, KEYS } from '../../utils/storage';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Mail, MessageSquare, MapPin, Navigation, Map } from 'lucide-react';

export default function Reports() {
    const students = getAll(KEYS.STUDENTS);
    const fees = getAll(KEYS.FEES);
    const rooms = getAll(KEYS.ROOMS);
    const attendance = getAll(KEYS.ATTENDANCE);
    const [commLogs] = useState(() => getAll(KEYS.EMAIL_SMS_LOGS));

    // Attendance trend (last 7 days)
    const today = new Date();
    const attDays = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today); d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayRecs = attendance.filter(a => a.date === dateStr);
        const present = dayRecs.filter(a => a.status === 'present').length;
        const absent = dayRecs.filter(a => a.status === 'absent').length;
        attDays.push({ date: d.toLocaleDateString('en-US', { weekday: 'short' }), present, absent });
    }

    // Fee data
    const feePie = [
        { name: 'Paid', value: fees.filter(f => f.status === 'paid').length },
        { name: 'Pending', value: fees.filter(f => f.status === 'pending').length },
        { name: 'Overdue', value: fees.filter(f => f.status === 'overdue').length },
    ];
    const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

    // Occupancy
    const occupancy = rooms.map(r => ({ name: `${r.block}-${r.number}`, pct: Math.round((r.occupants.length / r.capacity) * 100) }));

    const TooltipStyle = { contentStyle: { background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-1)' } };

    // Current branch for map
    const activeBranch = localStorage.getItem(KEYS.HOSTEL_BRANCH) || 'Colombo';

    // Hostel branch coordinates details
    const branchMapDetails = {
        Colombo: {
            address: '155 Galle Rd, Colombo 03, Sri Lanka',
            embedUrl: 'https://maps.google.com/maps?q=Colombo%2003,%20Galle%20Road&t=&z=14&ie=UTF8&iwloc=&output=embed'
        },
        Kandy: {
            address: '42 Hillside Dr, Primrose Gardens, Kandy, Sri Lanka',
            embedUrl: 'https://maps.google.com/maps?q=Kandy,%20Primrose%20Gardens&t=&z=14&ie=UTF8&iwloc=&output=embed'
        }
    }[activeBranch] || {
        address: 'Colombo, Sri Lanka',
        embedUrl: 'https://maps.google.com/maps?q=Colombo&t=&z=14&ie=UTF8&iwloc=&output=embed'
    };

    return (
        <div>
            <div className="page-header">
                <h1>HMS Reports & Branch Details</h1>
                <p>Operational analytics, communication logs, and location locator</p>
            </div>

            {/* Attendance Trend */}
            <div className="card mb-6">
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>📋 Attendance (Last 7 Days)</h2>
                <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={attDays}>
                        <defs>
                            <linearGradient id="gPresent" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="gAbsent" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="date" tick={{ fill: 'var(--text-3)', fontSize: 11 }} />
                        <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} />
                        <Tooltip {...TooltipStyle} />
                        <Legend />
                        <Area type="monotone" dataKey="present" stroke="#10b981" fill="url(#gPresent)" strokeWidth={2} />
                        <Area type="monotone" dataKey="absent" stroke="#ef4444" fill="url(#gAbsent)" strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="grid-2 mb-6">
                {/* Fee Pie */}
                <div className="card">
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>💰 Fee Status Distribution</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                            <Pie data={feePie} cx="50%" cy="50%" outerRadius={80} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                {feePie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                            </Pie>
                            <Tooltip {...TooltipStyle} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Occupancy */}
                <div className="card">
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>🏠 Room Occupancy %</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={occupancy} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-3)', fontSize: 11 }} unit="%" />
                            <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-3)', fontSize: 11 }} width={60} />
                            <Tooltip {...TooltipStyle} formatter={v => `${v}%`} />
                            <Bar dataKey="pct" name="Occupancy %" fill="var(--accent)" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid-2 mb-6">
                {/* Recruiter helper: Fake Emails & SMS logs list */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>📨 Communication Outbox Logs (Recruiter Audit)</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: 350, overflowY: 'auto' }}>
                        {commLogs.map(log => (
                            <div key={log.id} style={{ display: 'flex', gap: 12, paddingBottom: 10, borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                                <div style={{ padding: 8, background: 'var(--bg-3)', borderRadius: 8, display: 'flex', alignItems: 'center', height: 'fit-content' }}>
                                    {log.type === 'Email' ? <Mail size={16} color="var(--accent)" /> : <MessageSquare size={16} color="var(--success)" />}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div className="flex flex-between">
                                        <strong>To: {log.recipient}</strong>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>{log.timestamp}</span>
                                    </div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--accent)', marginTop: 2 }}>{log.subject}</div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginTop: 4 }}>{log.body}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recruiter helper: Google Maps branch location */}
                <div className="card">
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={18} color="var(--danger)" /> branch Location Locator
                    </h2>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 12 }}>
                        <strong>Active Address:</strong> {branchMapDetails.address}
                    </div>
                    <div style={{ width: '100%', height: 340, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
                        <iframe
                            src={branchMapDetails.embedUrl}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div>
                </div>
            </div>

            {/* Summary Table */}
            <div className="card">
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>📊 Fee Summary by Student</h2>
                <div className="table-wrapper">
                    <table>
                        <thead><tr><th>Student</th><th>Total Due</th><th>Total Paid</th><th>Balance</th></tr></thead>
                        <tbody>
                            {students.map(s => {
                                const stFees = fees.filter(f => f.studentId === s.id);
                                const due = stFees.reduce((t, f) => t + f.amount, 0);
                                const paid = stFees.filter(f => f.status === 'paid').reduce((t, f) => t + f.amount, 0);
                                return (
                                    <tr key={s.id}>
                                        <td style={{ fontWeight: 600 }}>{s.name}</td>
                                        <td>Rs. {due.toLocaleString()}</td>
                                        <td style={{ color: 'var(--success)' }}>Rs. {paid.toLocaleString()}</td>
                                        <td style={{ color: due - paid > 0 ? 'var(--danger)' : 'var(--success)' }}>Rs. {(due - paid).toLocaleString()}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
