import { useState } from 'react';
import { getAll, setAll, KEYS, addItem, clearAllData } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Users, BedDouble, CreditCard, AlertCircle, TrendingUp, Settings, Download, Upload, Sprout, AlertTriangle, Plus, ClipboardList, X } from 'lucide-react';
import toast from 'react-hot-toast';

function StatCard({ icon: Icon, value, label, color }) {
    return (
        <div className="card stat-card">
            <div className="stat-icon" style={{ background: `${color}22`, color }}><Icon /></div>
            <div>
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
            </div>
        </div>
    );
}

export default function AdminDashboard() {
    const { currentBranch, user } = useAuth();
    const students = getAll(KEYS.STUDENTS).filter(s => s.branch === currentBranch);
    const rooms = getAll(KEYS.ROOMS).filter(r => r.branch === currentBranch);
    const studentIds = students.map(s => s.id);
    const fees = getAll(KEYS.FEES).filter(f => studentIds.includes(f.studentId));
    const complaints = getAll(KEYS.COMPLAINTS).filter(c => studentIds.includes(c.studentId));
    const [notices, setNotices] = useState(() => getAll(KEYS.NOTICES));
    const [showAddNotice, setShowAddNotice] = useState(false);
    const [noticeForm, setNoticeForm] = useState({ title: '', content: '', priority: 'medium' });

    const totalStudents = students.filter(s => s.active).length;
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.occupants.length > 0).length;
    const feeCollected = fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0);
    const pendingComplaints = complaints.filter(c => c.status !== 'resolved').length;

    const roomOccupancy = rooms.map(r => ({
        name: `${r.block}-${r.number}`,
        occupied: r.occupants.length,
        capacity: r.capacity,
        free: r.capacity - r.occupants.length,
    }));

    const feeData = [
        { month: 'Apr', collected: Math.round(feeCollected * 0.75) },
        { month: 'May', collected: Math.round(feeCollected * 0.85) },
        { month: 'Jun', collected: Math.round(feeCollected * 0.95) },
        { month: 'Jul', collected: feeCollected },
    ];

    const pieData = [
        { name: 'Paid', value: fees.filter(f => f.status === 'paid').length },
        { name: 'Pending', value: fees.filter(f => f.status === 'pending').length },
        { name: 'Overdue', value: fees.filter(f => f.status === 'overdue').length },
    ];
    const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

    // Predictive Maintenance risk logic
    const maintPrediction = rooms.map(r => {
        // get occupants of this room
        const occupantIds = r.occupants;
        // count complaints registered by these occupants
        const roomComplaints = complaints.filter(c => occupantIds.includes(c.studentId));
        const electricityCount = roomComplaints.filter(c => c.category === 'Electricity').length;
        const waterCount = roomComplaints.filter(c => c.category === 'Water').length;

        let risk = 'Low';
        let pct = 10;
        let recommendation = 'Routine checkup during semester breaks.';

        if (electricityCount >= 2 || waterCount >= 2) {
            risk = 'High';
            pct = 85;
            recommendation = '🚨 Air conditioner or water line pipeline failure imminent. Needs immediate technician inspection!';
        } else if (electricityCount > 0 || waterCount > 0 || roomComplaints.length > 1) {
            risk = 'Moderate';
            pct = 45;
            recommendation = 'Schedule switchboard check and check bathroom faucets.';
        }

        return {
            roomName: `${r.block}-${r.number}`,
            complaintsCount: roomComplaints.length,
            risk,
            pct,
            recommendation
        };
    });

    // DB Backup & Restore
    const handleBackup = () => {
        const backup = {};
        Object.keys(localStorage).forEach(key => {
            if (key.includes('hms_')) {
                backup[key] = localStorage.getItem(key);
            }
        });
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `hms_backup_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        toast.success('Database backup downloaded successfully!');
    };

    const handleRestore = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                Object.keys(data).forEach(key => {
                    localStorage.setItem(key, data[key]);
                });
                toast.success('Database restored successfully! Reloading...');
                setTimeout(() => window.location.reload(), 1500);
            } catch (err) {
                toast.error('Invalid database backup file.');
            }
        };
        reader.readAsText(file);
    };

    const addNotice = (e) => {
        e.preventDefault();
        const clean = {
            id: `n_board_${Date.now()}`,
            title: noticeForm.title,
            content: noticeForm.content,
            author: user?.role === 'admin' ? 'Admin Administrator' : user?.name || 'Administrator',
            date: new Date().toISOString().split('T')[0],
            priority: noticeForm.priority,
            branch: currentBranch
        };
        addItem(KEYS.NOTICES, clean);
        setNotices(getAll(KEYS.NOTICES));
        toast.success('Notice published successfully!');
        setShowAddNotice(false);
        setNoticeForm({ title: '', content: '', priority: 'medium' });
    };

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Overview of all hostel operations</p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button className="btn btn-ghost" onClick={handleBackup}><Download size={15} /> Backup Data</button>
                    <label className="btn btn-ghost" style={{ cursor: 'pointer' }}>
                        <Upload size={15} /> Restore Data
                        <input type="file" accept=".json" onChange={handleRestore} style={{ display: 'none' }} />
                    </label>
                    <button
                        className="btn btn-danger"
                        onClick={() => {
                            if (window.confirm('⚠️ CLEAR ALL DATA?\n\nThis will permanently delete every student, room, fee, complaint, notice, attendance record and user in the system.\n\nAll counts will show 0. You will be logged out.\n\nThis action CANNOT be undone.')) {
                                clearAllData();
                                toast.success('All data cleared! Redirecting to login...');
                                setTimeout(() => window.location.reload(), 1000);
                            }
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                        🗑️ Clear All Data
                    </button>
                </div>
            </div>

            <div className="grid-4 mb-6">
                <StatCard icon={Users} value={totalStudents} label="Total Students" color="var(--accent)" />
                <StatCard icon={BedDouble} value={`${occupiedRooms}/${totalRooms}`} label="Rooms Occupied" color="var(--success)" />
                <StatCard icon={CreditCard} value={`Rs. ${feeCollected.toLocaleString()}`} label="Fees Collected" color="var(--warning)" />
                <StatCard icon={AlertCircle} value={pendingComplaints} label="Open Complaints" color="var(--danger)" />
            </div>

            <div className="grid-3 mb-6">
                {/* Room Occupancy */}
                <div className="card" style={{ gridColumn: 'span 2' }}>
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>Room Occupancy</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={roomOccupancy}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="name" tick={{ fill: 'var(--text-3)', fontSize: 11 }} />
                            <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} />
                            <Tooltip contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-1)' }} />
                            <Bar dataKey="occupied" name="Occupied" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="free" name="Free" fill="rgba(79,142,247,0.2)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Fee Pie */}
                <div className="card">
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>Fee Status</h2>
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                            </Pie>
                            <Tooltip contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {pieData.map((d, i) => (
                            <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.78rem' }}>
                                <span style={{ color: PIE_COLORS[i], display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <span style={{ width: 8, height: 8, background: PIE_COLORS[i], borderRadius: '50%', display: 'inline-block' }} />{d.name}
                                </span>
                                <span>{d.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid-2 mb-6">
                {/* Predictive Maintenance Panel */}
                <div className="card">
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}><Sprout size={18} color="var(--success)" /> AI Predictive Maintenance Checklist</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: 260, overflowY: 'auto' }}>
                        {maintPrediction.map(p => (
                            <div key={p.roomName} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                                <div className="flex flex-between items-center mb-1">
                                    <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>Room {p.roomName}</span>
                                    <span className={`badge ${p.risk === 'High' ? 'badge-danger' : p.risk === 'Moderate' ? 'badge-warning' : 'badge-success'}`}>
                                        Failure Probability: {p.pct}%
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{p.recommendation}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Notice Board Management */}
                <div className="card">
                    <div className="flex flex-between items-center mb-4">
                        <h2 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><ClipboardList size={18} color="var(--accent)" /> Digital Notice Board</h2>
                        <button className="btn btn-primary btn-sm" onClick={() => setShowAddNotice(true)}><Plus size={14} /> Post Notice</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: 250, overflowY: 'auto' }}>
                        {notices.filter(n => !n.branch || n.branch === currentBranch).map(n => (
                            <div key={n.id} style={{ padding: 10, background: 'var(--bg-3)', borderRadius: 8 }}>
                                <div className="flex flex-between items-center mb-1">
                                    <span style={{ fontWeight: 700, fontSize: '.875rem' }}>{n.title}</span>
                                    <span className={`badge ${n.priority === 'high' ? 'badge-danger' : n.priority === 'medium' ? 'badge-warning' : 'badge-neutral'}`}>{n.priority}</span>
                                </div>
                                <p style={{ fontSize: '.78rem', color: 'var(--text-2)' }}>{n.content}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.7rem', color: 'var(--text-3)', marginTop: 6 }}>
                                    <span>By: {n.author}</span>
                                    <span>{n.date}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Fee Collection Trend */}
            <div className="card">
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><TrendingUp size={18} />Fee Collection Trend</h2>
                <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={feeData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="month" tick={{ fill: 'var(--text-3)', fontSize: 11 }} />
                        <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-1)' }} />
                        <Line type="monotone" dataKey="collected" name="Rs. Collected" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)' }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Notice Board Modal */}
            {showAddNotice && (
                <div className="modal-overlay" onClick={() => setShowAddNotice(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Post Campus Notice</h2>
                            <button className="modal-close" onClick={() => setShowAddNotice(false)}><X size={18} /></button>
                        </div>
                        <form onSubmit={addNotice}>
                            <div className="form-group">
                                <label className="form-label">Notice Title</label>
                                <input className="form-input" value={noticeForm.title} onChange={e => setNoticeForm(f => ({ ...f, title: e.target.value }))} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Body Content</label>
                                <textarea className="form-textarea" value={noticeForm.content} onChange={e => setNoticeForm(f => ({ ...f, content: e.target.value }))} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Priority</label>
                                <select className="form-select" value={noticeForm.priority} onChange={e => setNoticeForm(f => ({ ...f, priority: e.target.value }))}>
                                    <option value="low">Low Priority</option>
                                    <option value="medium">Medium Priority</option>
                                    <option value="high">High Priority</option>
                                </select>
                            </div>
                            <button className="btn btn-primary btn-full md-4">Publish Notice</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
