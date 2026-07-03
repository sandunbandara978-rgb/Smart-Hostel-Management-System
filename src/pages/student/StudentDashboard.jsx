import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAll, KEYS } from '../../utils/storage';
import { BedDouble, CalendarDays, CreditCard, UserCheck, ClipboardList, QrCode, ShieldAlert, X } from 'lucide-react';

export default function StudentDashboard() {
    const { user } = useAuth();
    const student = getAll(KEYS.STUDENTS).find(s => s.id === user.linkedStudentId);
    const rooms = getAll(KEYS.ROOMS);
    const fees = getAll(KEYS.FEES).filter(f => f.studentId === student?.id);
    const leaves = getAll(KEYS.LEAVE).filter(l => l.studentId === student?.id);
    const att = getAll(KEYS.ATTENDANCE).filter(a => a.studentId === student?.id);

    const { currentBranch } = useAuth();
    const [showIdCard, setShowIdCard] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [priFilter, setPriFilter] = useState('all');

    const notices = getAll(KEYS.NOTICES);
    const filteredNotices = notices
        .filter(n => !n.branch || n.branch === currentBranch)
        .filter(n => priFilter === 'all' || n.priority === priFilter)
        .filter(n =>
            n.title.toLowerCase().includes(searchText.toLowerCase()) ||
            n.content.toLowerCase().includes(searchText.toLowerCase())
        );

    if (!student) return <div className="card"><p>Student record not found.</p></div>;

    const room = rooms.find(r => r.id === student.roomId);
    const roommates = room ? room.occupants.filter(id => id !== student.id).map(id => getAll(KEYS.STUDENTS).find(s => s.id === id)?.name).filter(Boolean) : [];

    const pendingFee = fees.find(f => f.status !== 'paid');
    const lastLeave = [...leaves].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];

    const totalDays = att.length;
    const presentDays = att.filter(a => a.status === 'present').length;
    const attPct = totalDays ? Math.round((presentDays / totalDays) * 100) : 0;

    // Generate fake QR points SVG
    const qrSvgGrid = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            // randomly fill black squares to simulate a QR code
            const isBlack = (r % 3 === 0 && c % 2 === 0) || (r < 3 && c < 3) || (r > 5 && c < 3) || (r < 3 && c > 5) || Math.random() > 0.6;
            qrSvgGrid.push({ r, c, isBlack });
        }
    }

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div>
                    <h1>Welcome, {student.name} 👋</h1>
                    <p>{student.course} · Year {student.year}</p>
                </div>
                <button className="btn btn-ghost" onClick={() => setShowIdCard(true)}>
                    <QrCode size={15} /> My Hostel ID Card
                </button>
            </div>

            <div className="grid-2 mb-6">
                {/* Room Card */}
                <div className="card" style={{ background: 'linear-gradient(135deg,rgba(79,142,247,0.1),rgba(79,142,247,0.03))' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                        <BedDouble size={20} color="var(--accent)" />
                        <span style={{ fontWeight: 700 }}>My Room</span>
                    </div>
                    {room ? <>
                        <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent)' }}>{room.block}-{room.number}</div>
                        <div style={{ color: 'var(--text-2)', fontSize: '.82rem', marginTop: 6 }}>Block {room.block} · Capacity {room.capacity}</div>
                        <div style={{ display: 'flex', gap: 6, margin: '8px 0 10px' }}>
                            <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>{room.preferences?.ac ? '❄️ AC' : '💨 Non-AC'}</span>
                            <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>📚 {room.preferences?.studyHours} study</span>
                            <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>🐔 {room.preferences?.lifestyle === 'early-bird' ? 'Early' : 'Night'}</span>
                        </div>
                        <div style={{ marginTop: 10 }}>
                            <div style={{ fontSize: '.75rem', color: 'var(--text-3)', marginBottom: 4 }}>Roommates</div>
                            {roommates.length ? roommates.map(n => <div key={n} style={{ fontSize: '.82rem' }}>👤 {n}</div>) : <span style={{ color: 'var(--text-3)', fontSize: '.82rem' }}>No roommates</span>}
                        </div>
                    </> : <div style={{ color: 'var(--text-3)' }}>No room assigned</div>}
                </div>

                {/* Attendance */}
                <div className="card" style={{ background: 'linear-gradient(135deg,rgba(16,185,129,0.1),rgba(16,185,129,0.03))' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                        <UserCheck size={20} color="var(--success)" />
                        <span style={{ fontWeight: 700 }}>Attendance</span>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, color: attPct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{attPct}%</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.82rem', marginTop: 6 }}>{presentDays} / {totalDays} days present</div>
                    <div className="occ-bar mt-4">
                        <div className="occ-fill" style={{ width: `${attPct}%`, background: attPct >= 75 ? 'var(--success)' : 'var(--danger)' }} />
                    </div>
                </div>
            </div>

            <div className="grid-3 mb-6">
                {/* Pending Fee */}
                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <CreditCard size={20} color="var(--warning)" />
                        <span style={{ fontWeight: 700 }}>Pending Fee</span>
                    </div>
                    {pendingFee ? <>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--warning)' }}>Rs. {pendingFee.amount.toLocaleString()}</div>
                        <div style={{ color: 'var(--text-2)', fontSize: '.82rem', marginTop: 4 }}>{pendingFee.month}</div>
                        <span className={`badge mt-4 ${pendingFee.status === 'overdue' ? 'badge-danger' : 'badge-warning'}`}>{pendingFee.status}</span>
                    </> : <div style={{ color: 'var(--success)' }}>✅ All fees paid!</div>}
                </div>

                {/* Last Leave */}
                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <CalendarDays size={20} color="var(--accent-2)" />
                        <span style={{ fontWeight: 700 }}>Latest Leave</span>
                    </div>
                    {lastLeave ? <>
                        <div style={{ fontWeight: 600 }}>{lastLeave.reason}</div>
                        <div style={{ color: 'var(--text-2)', fontSize: '.82rem', marginTop: 4 }}>{lastLeave.fromDate} → {lastLeave.toDate}</div>
                        <span className={`badge mt-4 ${lastLeave.status === 'approved' ? 'badge-success' :
                            lastLeave.status === 'rejected' ? 'badge-danger' : 'badge-warning'
                            }`}>{lastLeave.status}</span>
                    </> : <div style={{ color: 'var(--text-3)' }}>No leave requests yet</div>}
                </div>

                {/* Emergency SOS Guidelines */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <ShieldAlert size={20} color="var(--danger)" />
                        <span style={{ fontWeight: 700 }}>SOS Guidelines</span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', lineHeight: 1.4, flex: 1 }}>
                        If you face an immediate medical emergency or security threat, hit the red **EMERGENCY SOS** button in the sidebar. This raises an active siren alert on warden screens.
                    </p>
                </div>
            </div>

            {/* Digital Campus Notice Board */}
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ClipboardList size={18} color="var(--accent)" /> Digital Notice Board ({currentBranch} Branch)
                    </h2>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <input
                            className="form-input"
                            style={{ width: 160, padding: '4px 8px', fontSize: '0.78rem', height: 28 }}
                            placeholder="Search notices..."
                            value={searchText}
                            onChange={e => setSearchText(e.target.value)}
                        />
                        <select
                            className="form-select"
                            style={{ width: 100, padding: '4px 8px', fontSize: '0.78rem', height: 28 }}
                            value={priFilter}
                            onChange={e => setPriFilter(e.target.value)}
                        >
                            <option value="all">All Priorities</option>
                            <option value="high">High only</option>
                            <option value="medium">Medium only</option>
                            <option value="low">Low only</option>
                        </select>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {filteredNotices.length === 0 ? (
                        <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-3)', fontSize: '0.82rem' }}>No notices match your keywords or filters.</div>
                    ) : (
                        filteredNotices.map(notice => (
                            <div key={notice.id} style={{ padding: '14px 18px', background: 'var(--bg-3)', borderRadius: 10, borderLeft: `6px solid ${notice.priority === 'high' ? 'var(--danger)' : notice.priority === 'medium' ? 'var(--warning)' : 'var(--accent)'}` }}>
                                <div className="flex flex-between items-center mb-2">
                                    <span style={{ fontWeight: 700, fontSize: '.9rem' }}>{notice.title}</span>
                                    <span className={`badge ${notice.priority === 'high' ? 'badge-danger' : notice.priority === 'medium' ? 'badge-warning' : 'badge-neutral'}`}>
                                        {notice.priority} Notice
                                    </span>
                                </div>
                                <p style={{ fontSize: '0.82rem', color: 'var(--text-2)', lineHeight: 1.4 }}>{notice.content}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.7rem', color: 'var(--text-3)', marginTop: 8 }}>
                                    <span>Author: {notice.author}</span>
                                    <span>Date: {notice.date}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* ID Card Modal */}
            {showIdCard && (
                <div className="modal-overlay" onClick={() => setShowIdCard(false)}>
                    <div className="modal" style={{ maxWidth: 360, padding: 0, overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                        <div style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))', padding: '24px 20px', color: '#fff', textAlign: 'center', position: 'relative' }}>
                            <button style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }} onClick={() => setShowIdCard(false)}>
                                <X size={18} />
                            </button>
                            <div style={{ width: 68, height: 68, borderRadius: '50%', background: '#fff', color: 'var(--accent-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 700, margin: '0 auto 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
                                {student.name[0]}
                            </div>
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>HMS Student ID</h2>
                            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(255,255,255,0.7)' }}>
                                {student.branch || currentBranch} Campus
                            </span>
                        </div>

                        <div style={{ padding: '24px 20px', textAlign: 'center', background: 'var(--bg-2)' }}>
                            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>{student.name}</div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem', marginTop: 4 }}>ID: STU-{student.id.toUpperCase()}</div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem' }}>Room: {room ? `${room.block}-${room.number}` : '—'}</div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem', marginBottom: 20 }}>{student.phone}</div>

                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
                                {/* Dynamic QR Code widget */}
                                <div style={{ padding: 6, background: '#fff', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
                                    <svg width="84" height="84" viewBox="0 0 9 9">
                                        {qrSvgGrid.map((p, idx) => (
                                            <rect
                                                key={idx}
                                                x={p.c}
                                                y={p.r}
                                                width="1"
                                                height="1"
                                                fill={p.isBlack ? '#161b22' : '#ffffff'}
                                            />
                                        ))}
                                    </svg>
                                </div>

                                {/* Barcode widget wrapper */}
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 6, background: '#fff', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.1)', minWidth: 100 }}>
                                    <div style={{ display: 'flex', height: 42, gap: '1px', background: '#fff', padding: '4px 2px' }}>
                                        {[1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 2].map((w, idx) => (
                                            <div key={idx} style={{ width: w, background: idx % 2 === 0 ? '#111' : '#fff', height: '100%' }} />
                                        ))}
                                    </div>
                                    <span style={{ fontSize: '0.48rem', letterSpacing: 0.5, color: '#161b22', fontWeight: 700, marginTop: 4 }}>STU-{student.id.toUpperCase()}</span>
                                </div>
                            </div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-3)', marginTop: 14 }}>
                                Scan barcode or QR code at security gates
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
