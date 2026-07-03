import { useState } from 'react';
import { getAll, KEYS } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import { UserCheck, UserPlus, CalendarDays, MessageSquare, Send, Mail } from 'lucide-react';

export default function WardenDashboard() {
    const { currentBranch } = useAuth();
    const [logType, setLogType] = useState('all'); // all | sms | email

    // Retrieve storage lists
    const allStudents = getAll(KEYS.STUDENTS);
    const allRooms = getAll(KEYS.ROOMS);
    const attendance = getAll(KEYS.ATTENDANCE);
    const leaves = getAll(KEYS.LEAVE);
    const complaints = getAll(KEYS.COMPLAINTS);
    const visitors = getAll(KEYS.VISITORS);

    // Apply branch filters
    const students = allStudents.filter(s => s.branch === currentBranch);
    const studentIds = students.map(s => s.id);

    const branchRooms = allRooms.filter(r => r.branch === currentBranch);
    const roomIds = branchRooms.map(r => r.id);

    const today = new Date().toISOString().split('T')[0];
    const todayAtt = attendance.filter(a => a.date === today && studentIds.includes(a.studentId));
    const presentToday = todayAtt.filter(a => a.status === 'present').length;
    const attPct = students.length ? Math.round((presentToday / students.length) * 100) : 0;

    const pendingLeaves = leaves.filter(l => l.status === 'pending' && studentIds.includes(l.studentId)).length;
    const openComplaints = complaints.filter(c => c.status !== 'resolved' && studentIds.includes(c.studentId)).length;

    // Filter visitors by whether they visited rooms in the active branch
    const visitorsToday = visitors.filter(v => v.entryTime?.startsWith(today) && roomIds.includes(v.roomId)).length;

    const cards = [
        { icon: UserCheck, value: `${attPct}%`, label: "Today's Attendance", color: 'var(--success)' },
        { icon: CalendarDays, value: pendingLeaves, label: 'Pending Leave Requests', color: 'var(--warning)' },
        { icon: MessageSquare, value: openComplaints, label: 'Open Complaints', color: 'var(--danger)' },
        { icon: UserPlus, value: visitorsToday, label: "Today's Visitors", color: 'var(--accent-3)' },
    ];

    const pendingLeaveList = leaves.filter(l => l.status === 'pending' && studentIds.includes(l.studentId)).slice(0, 3);

    // Mock logs representing the background notifications sent via SMS and Email
    const mockCommunicationLogs = [
        { id: 1, type: 'sms', recipient: 'Parent (K. Perera)', text: '🚨 HMS Alert: Emergency SOS triggered by student Nuwan Perera (Colombo)! Security dispatched.', time: '10 mins ago' },
        { id: 2, type: 'email', recipient: 's.fernando@hms.com', text: 'Leave Request Approved: Shift date from 2026-07-03 to 2026-07-06 has been checked by Warden.', time: '1 hr ago' },
        { id: 3, type: 'sms', recipient: 'Parent (F. Fernando)', text: 'HMS Notification: Child Shenal Fernando has checked out of the hostel gates at 16:45.', time: '2 hrs ago' },
        { id: 4, type: 'email', recipient: 'm.kandy@hms.com', text: 'New Room Match Recommendation: Verified compatibility profile check completed for Room A204.', time: '4 hrs ago' },
        { id: 5, type: 'sms', recipient: 'Parent (P. Silva)', text: 'HMS invoice: July semester room fee receipt generated. Amount Rs. 14,000 paid.', time: '1 day ago' },
    ];

    const filteredLogs = mockCommunicationLogs.filter(log => logType === 'all' || log.type === logType);

    return (
        <div>
            <div className="page-header">
                <h1>Warden Dashboard ({currentBranch} Branch)</h1>
                <p>Daily hostel monitoring overview</p>
            </div>

            <div className="grid-4 mb-6">
                {cards.map(c => (
                    <div className="card stat-card" key={c.label}>
                        <div className="stat-icon" style={{ background: `${c.color}22`, color: c.color }}><c.icon size={22} /></div>
                        <div><div className="stat-value">{c.value}</div><div className="stat-label">{c.label}</div></div>
                    </div>
                ))}
            </div>

            <div className="grid-2 mb-6">
                {/* Pending leaves */}
                <div className="card">
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>⏳ Pending Leave Requests</h2>
                    {pendingLeaveList.length === 0 ? <div style={{ color: 'var(--text-3)', fontSize: '.85rem' }}>No pending requests</div> :
                        pendingLeaveList.map(l => {
                            const st = allStudents.find(s => s.id === l.studentId);
                            return (
                                <div key={l.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                                    <div style={{ fontWeight: 600 }}>{st?.name}</div>
                                    <div style={{ fontSize: '.78rem', color: 'var(--text-2)' }}>{l.fromDate} → {l.toDate} · {l.reason}</div>
                                </div>
                            );
                        })}
                </div>

                {/* Attendance summary */}
                <div className="card">
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>📋 Today's Attendance Check</h2>
                    {students.length === 0 ? <div style={{ color: 'var(--text-3)', fontSize: '.85rem' }}>No registered student records</div> :
                        students.slice(0, 5).map(s => {
                            const rec = todayAtt.find(a => a.studentId === s.id);
                            return (
                                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                                    <span style={{ fontSize: '.85rem' }}>{s.name}</span>
                                    <span className={`badge ${rec?.status === 'present' ? 'badge-success' : rec?.status === 'absent' ? 'badge-danger' : 'badge-neutral'}`}>
                                        {rec?.status || 'No record'}
                                    </span>
                                </div>
                            );
                        })
                    }
                </div>
            </div>

            {/* Email & SMS Simulated Live Logs */}
            <div className="card">
                <div className="flex flex-between items-center mb-4" style={{ flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <h2 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                            💬 Simulated Communication Dispatch Logs
                        </h2>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                            Live monitoring of simulated automated SMS SMS messages & Email receipts sent to Parents & Students.
                        </span>
                    </div>
                    <div className="flex gap-2">
                        <button className={`btn btn-sm ${logType === 'all' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setLogType('all')}>All Logs</button>
                        <button className={`btn btn-sm ${logType === 'sms' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setLogType('sms')}><Send size={12} /> SMS ONLY</button>
                        <button className={`btn btn-sm ${logType === 'email' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setLogType('email')}><Mail size={12} /> EMAIL ONLY</button>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {filteredLogs.map(log => (
                        <div key={log.id} style={{ display: 'flex', gap: 12, padding: 12, background: 'var(--bg-3)', borderRadius: 8, alignItems: 'flex-start' }} className="fade-in">
                            <div style={{ padding: 8, background: log.type === 'sms' ? 'rgba(52,211,153,0.1)' : 'rgba(56,189,248,0.1)', color: log.type === 'sms' ? '#34d399' : '#38bdf8', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {log.type === 'sms' ? <Send size={15} /> : <Mail size={15} />}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                                    <span style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-1)' }}>To: {log.recipient}</span>
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>{log.time}</span>
                                </div>
                                <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', margin: 0, fontFamily: 'monospace', lineHeight: 1.4 }}>{log.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
