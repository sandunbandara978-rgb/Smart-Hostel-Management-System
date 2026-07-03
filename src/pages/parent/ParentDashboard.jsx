import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAll, KEYS } from '../../utils/storage';
import { Eye, UserCheck, CreditCard, CalendarDays, ClipboardList, QrCode, X } from 'lucide-react';

export default function ParentDashboard() {
    const { user } = useAuth();
    const student = getAll(KEYS.STUDENTS).find(s => s.id === user.linkedStudentId);
    const rooms = getAll(KEYS.ROOMS);
    const room = student ? rooms.find(r => r.id === student.roomId) : null;
    const [showIdCard, setShowIdCard] = useState(false);

    if (!student) return <div className="card"><p style={{ color: 'var(--text-3)' }}>No linked student found.</p></div>;

    const fees = getAll(KEYS.FEES).filter(f => f.studentId === student.id);
    const leaves = getAll(KEYS.LEAVE).filter(l => l.studentId === student.id);
    const attendance = getAll(KEYS.ATTENDANCE).filter(a => a.studentId === student.id);
    const present = attendance.filter(a => a.status === 'present').length;
    const attPct = attendance.length ? Math.round((present / attendance.length) * 100) : 0;
    const pendingFees = fees.filter(f => f.status !== 'paid').length;
    const pendingLeaves = leaves.filter(l => l.status === 'pending').length;

    // Retrieve active SOS status and notices filtered by child branch
    const childBranch = student.branch || 'Colombo';
    const notices = getAll(KEYS.NOTICES).filter(n => !n.branch || n.branch === childBranch);
    const sosActive = localStorage.getItem('hms_sos_active') === 'true';

    const qrSvgGrid = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const isBlack = (r % 3 === 0 && c % 2 === 0) || (r < 3 && c < 3) || (r > 5 && c < 3) || (r < 3 && c > 5) || Math.random() > 0.6;
            qrSvgGrid.push({ r, c, isBlack });
        }
    }

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div>
                    <h1>Parent Portal</h1>
                    <p>Monitoring {student.name}'s hostel life ({childBranch} branch)</p>
                </div>
                <button className="btn btn-ghost" onClick={() => setShowIdCard(true)}>
                    <QrCode size={15} /> View Child ID Card
                </button>
            </div>

            {/* Emergency Alert Panel if code red active */}
            {sosActive && (
                <div className="sos-banner mb-6" style={{ background: 'var(--danger)', color: '#fff', borderRadius: 8, padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontWeight: 700, fontSize: '.95rem' }}>
                        🚨 EMERGENCY SOS WARNING ACTIVE
                    </span>
                    <p style={{ fontSize: '0.8rem', margin: 0, opacity: 0.95 }}>
                        Your child, {student.name}, has triggered a panic emergency SOS! The Warden and Campus emergency responders have been coordinates dispatched. Wait for updates.
                    </p>
                </div>
            )}

            <div className="card mb-6" style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.1),rgba(124,58,237,0.03))' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--accent-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, flexShrink: 0 }}>
                        {student.name[0]}
                    </div>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{student.name}</div>
                        <div style={{ color: 'var(--text-2)', fontSize: '.85rem' }}>{student.course} · Year {student.year}</div>
                        <div style={{ color: 'var(--text-2)', fontSize: '.85rem' }}>Room: {room ? `${room.block}-${room.number}` : 'Unassigned'}</div>
                    </div>
                    <div style={{ marginLeft: 'auto' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.78rem', color: 'var(--text-3)' }}>
                            <Eye size={14} /><span>Read-only access</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid-3 mb-6">
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><UserCheck size={24} color="var(--success)" /></div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: attPct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{attPct}%</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginTop: 4 }}>Attendance Rate</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><CreditCard size={24} color={pendingFees > 0 ? 'var(--warning)' : 'var(--success)'} /></div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: pendingFees > 0 ? 'var(--warning)' : 'var(--success)' }}>{pendingFees}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginTop: 4 }}>Pending Fees</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><CalendarDays size={24} color="var(--accent-2)" /></div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent-2)' }}>{pendingLeaves}</div>
                    <div style={{ color: 'var(--text-2)', fontSize: '.8rem', marginTop: 4 }}>Pending Leaves</div>
                </div>
            </div>

            {/* Campus notice board */}
            <div className="card">
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ClipboardList size={18} color="var(--accent)" /> Digital Notice Board ({childBranch} Campus)
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {notices.length === 0 ? (
                        <p style={{ color: 'var(--text-3)', fontSize: '0.8rem', textAlign: 'center', padding: 12 }}>No branch notices posted.</p>
                    ) : (
                        notices.map(notice => (
                            <div key={notice.id} style={{ padding: '14px 18px', background: 'var(--bg-3)', borderRadius: 10, borderLeft: `4px solid ${notice.priority === 'high' ? 'var(--danger)' : notice.priority === 'medium' ? 'var(--warning)' : 'var(--accent)'}` }}>
                                <div className="flex flex-between items-center mb-2">
                                    <span style={{ fontWeight: 700, fontSize: '.9rem' }}>{notice.title}</span>
                                    <span className={`badge ${notice.priority === 'high' ? 'badge-danger' : notice.priority === 'medium' ? 'badge-warning' : 'badge-neutral'}`}>
                                        {notice.priority}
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
                                {childBranch} Campus
                            </span>
                        </div>

                        <div style={{ padding: '24px 20px', textAlign: 'center', background: 'var(--bg-2)' }}>
                            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>{student.name}</div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem', marginTop: 4 }}>ID: STU-{student.id.toUpperCase()}</div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem' }}>Room: {room ? `${room.block}-${room.number}` : '—'}</div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem', marginBottom: 20 }}>{student.phone}</div>

                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
                                {/* Dynamic QR Code */}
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

                                {/* Barcode widget grid */}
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
                                Gate clearance barcode & QR card check
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
