import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getAll, KEYS, setAll, getBotResponse, pushNotification, BRANCH_MAPS } from '../utils/storage';
import {
    LayoutDashboard, Users, CreditCard, BarChart3,
    CalendarDays, MessageSquare, LogOut, Bell,
    UserCheck, UserPlus, Home, BedDouble,
    Sun, Moon, ShieldAlert, HeartHandshake, Send, X, Landmark,
    MapPin, Menu
} from 'lucide-react';
import toast from 'react-hot-toast';

const navConfig = {
    admin: [
        { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
        { to: '/admin/rooms', icon: BedDouble, label: 'Rooms' },
        { to: '/admin/students', icon: Users, label: 'Students' },
        { to: '/admin/fees', icon: CreditCard, label: 'Fees' },
        { to: '/admin/reports', icon: BarChart3, label: 'Reports' },
    ],
    student: [
        { to: '/student', icon: LayoutDashboard, label: 'Dashboard', end: true },
        { to: '/student/leave', icon: CalendarDays, label: 'Leave' },
        { to: '/student/fees', icon: CreditCard, label: 'Fee Payment' },
        { to: '/student/complaints', icon: MessageSquare, label: 'Complaints' },
        { to: '/student/attendance', icon: UserCheck, label: 'Attendance' },
    ],
    warden: [
        { to: '/warden', icon: LayoutDashboard, label: 'Dashboard', end: true },
        { to: '/warden/attendance', icon: UserCheck, label: 'Attendance' },
        { to: '/warden/visitors', icon: UserPlus, label: 'Visitors' },
        { to: '/warden/leave', icon: CalendarDays, label: 'Leave Approval' },
        { to: '/warden/complaints', icon: MessageSquare, label: 'Complaints' },
    ],
    parent: [
        { to: '/parent', icon: Home, label: 'Dashboard', end: true },
        { to: '/parent/attendance', icon: UserCheck, label: 'Attendance' },
        { to: '/parent/fees', icon: CreditCard, label: 'Fees' },
        { to: '/parent/leave', icon: CalendarDays, label: 'Leave History' },
    ],
};

const roleLabel = { admin: 'Admin', student: 'Student', warden: 'Warden', parent: 'Parent' };

function NotificationPanel({ userId, onClose }) {
    const [notifs, setNotifs] = useState([]);
    useEffect(() => {
        const all = getAll(KEYS.NOTIFICATIONS).filter(n => n.userId === userId);
        setNotifs(all.reverse());
    }, [userId]);

    const markRead = () => {
        const all = getAll(KEYS.NOTIFICATIONS).map(n => n.userId === userId ? { ...n, read: true } : n);
        setAll(KEYS.NOTIFICATIONS, all);
        setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    };

    const typeColor = { success: 'var(--success)', warning: 'var(--warning)', danger: 'var(--danger)', info: 'var(--accent)' };
    return (
        <div className="notif-panel">
            <div className="flex flex-between items-center" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 700, fontSize: '.875rem' }}>Notifications</span>
                <button onClick={markRead} className="btn btn-ghost btn-sm">Mark all read</button>
            </div>
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {notifs.length === 0 && <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-3)', fontSize: '.82rem' }}>No notifications</div>}
                {notifs.map(n => (
                    <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}>
                        <div style={{ color: typeColor[n.type] || 'var(--text-1)', fontWeight: n.read ? 400 : 600 }}>{n.message}</div>
                        <div style={{ color: 'var(--text-3)', fontSize: '.7rem', marginTop: 2 }}>{n.createdAt}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function AIFAQChatbot() {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Hi! I am the HMS Pro AI Assistant. Ask me anything about WiFi, food, mess hours, leave permissions, or laundry!' }
    ]);
    const endRef = useRef(null);

    const suggestChips = [
        "WiFi Password",
        "Mess Hours",
        "Leave Request",
        "Visitors Policy",
        "Hostel Fee info",
        "Laundry Timings"
    ];

    useEffect(() => {
        if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' });
    }, [messages, open]);

    const handleSend = (textToSend) => {
        const msg = textToSend || input;
        if (!msg.trim()) return;
        const userMsg = msg.trim();
        setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
        if (!textToSend) setInput('');
        setTimeout(() => {
            const response = getBotResponse(userMsg);
            setMessages(prev => [...prev, { sender: 'bot', text: response }]);
        }, 500);
    };

    return (
        <>
            <div className="chatbot-bubble" onClick={() => setOpen(o => !o)}>
                <HeartHandshake size={24} />
            </div>
            {open && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <span>🧙‍♂️ HMS Pro AI Chatbot</span>
                        <button style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }} onClick={() => setOpen(false)}>
                            <X size={18} />
                        </button>
                    </div>
                    <div className="chatbot-msgs">
                        {messages.map((m, i) => (
                            <div key={i} className={`cb-msg ${m.sender === 'user' ? 'cb-msg-user' : 'cb-msg-bot'}`}>
                                {m.text}
                            </div>
                        ))}
                        <div ref={endRef} />
                    </div>
                    {/* Suggested Chips */}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '0 12px 10px', background: 'var(--bg-2)' }}>
                        {suggestChips.map(chip => (
                            <button
                                key={chip}
                                className="quick-btn"
                                style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: 12 }}
                                onClick={() => handleSend(chip)}
                            >
                                {chip}
                            </button>
                        ))}
                    </div>
                    <div className="chatbot-input-bar">
                        <input className="form-input" style={{ padding: '6px 12px' }} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Ask something..." />
                        <button className="btn btn-primary btn-sm" onClick={() => handleSend()}><Send size={14} /></button>
                    </div>
                </div>
            )}
        </>
    );
}

export default function Layout() {
    const {
        user, logout, unreadCount,
        theme, toggleTheme,
        currentBranch, changeBranch,
        sosActive, triggerSOS, resolveSOS
    } = useAuth();

    const navigate = useNavigate();
    const [showNotif, setShowNotif] = useState(false);
    const [count, setCount] = useState(0);
    const bellRef = useRef();

    // Mobile Responsive states
    const [mobileOpen, setMobileOpen] = useState(false);
    const [showMap, setShowMap] = useState(false);

    useEffect(() => { setCount(unreadCount()); }, [showNotif, user]);

    const handleLogout = () => { logout(); navigate('/login'); };

    const links = navConfig[user?.role] || [];

    useEffect(() => {
        const handler = (e) => { if (bellRef.current && !bellRef.current.contains(e.target)) setShowNotif(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // Web Audio Synthesized Siren
    useEffect(() => {
        if (!sosActive) return;
        let audioCtx;
        let interval;
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            interval = setInterval(() => {
                if (audioCtx.state === 'suspended') {
                    audioCtx.resume();
                }
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(880, audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.4);
                gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.5);
            }, 600);
        } catch (e) {
            console.log("AudioContext siren alert failed to play:", e);
        }
        return () => {
            if (interval) clearInterval(interval);
            if (audioCtx) {
                audioCtx.close().catch(() => { });
            }
        };
    }, [sosActive]);

    const triggerEmergency = () => {
        if (confirm('🚨 ACTIVATE EMERGENCY SOS?\nThis alerts the Warden & Support Staff immediately via active sirens.')) {
            triggerSOS(user?.name || 'A student');
            toast.error('Emergency SOS activated. Stay where you are, help is on the way.', { duration: 8000 });
        }
    };

    return (
        <div className="app-shell">
            {/* Mobile Sidebar overlay backdrop toggle */}
            {mobileOpen && (
                <div
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 98 }}
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
                <div className="sidebar-logo">
                    <Landmark />
                    <span>HMS Pro</span>
                    <button
                        style={{ display: 'none', background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer', marginLeft: 'auto' }}
                        className="mobile-toggle-btn"
                        onClick={() => setMobileOpen(false)}
                    >
                        <X size={20} />
                    </button>
                    {/* Add style helper directly for mobile buttons toggle display */}
                    <style>{`
                        @media(max-width: 900px) {
                            .mobile-toggle-btn { display: block !important; }
                        }
                    `}</style>
                </div>
                <div className={`sidebar-role-badge role-${user?.role}`}>{roleLabel[user?.role]}</div>

                {/* Multi-hostel Selection (recruiter feature) */}
                <div style={{ padding: '0 16px 12px', borderBottom: '1px solid var(--border)' }}>
                    <label className="form-label" style={{ fontSize: '0.65rem' }}>Active Branch</label>
                    <select
                        className="form-select"
                        style={{ padding: '4px 8px', fontSize: '0.75rem', marginTop: 4, height: 28 }}
                        value={currentBranch}
                        onChange={(e) => {
                            changeBranch(e.target.value);
                            toast.success(`Switched branch to ${e.target.value}`);
                            window.location.reload();
                        }}
                    >
                        <option value="Colombo">Colombo City Hostel</option>
                        <option value="Kandy">Kandy Hillside Hostel</option>
                    </select>

                    <button
                        className="btn btn-ghost btn-sm w-full mt-2"
                        onClick={() => setShowMap(!showMap)}
                        style={{ fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    >
                        <MapPin size={12} /> {showMap ? 'Hide Hostel Map' : 'Show Hostel Map'}
                    </button>
                </div>

                {/* Collapsible Iframe Maps Widget */}
                {showMap && (
                    <div className="fade-in" style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
                        <iframe
                            src={BRANCH_MAPS[currentBranch] || "https://maps.google.com"}
                            width="100%"
                            height="120"
                            style={{ border: 0, borderRadius: 8, background: '#1c222c' }}
                            allowFullScreen=""
                            loading="lazy"
                            title="hostel-branches-map"
                        />
                    </div>
                )}

                <nav className="sidebar-nav">
                    <div className="nav-section-title">Navigation</div>
                    {links.map(({ to, icon: Icon, label, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                            onClick={() => setMobileOpen(false)}
                        >
                            <Icon />{label}
                        </NavLink>
                    ))}
                </nav>

                {/* SOS emergency button for students */}
                {user?.role === 'student' && (
                    <div style={{ padding: 16 }}>
                        <button className="btn btn-danger btn-full btn-sm" onClick={triggerEmergency} style={{ animation: 'pulse 1.5s infinite' }}>
                            <ShieldAlert size={14} /> EMERGENCY SOS
                        </button>
                    </div>
                )}

                <div className="sidebar-footer">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '.9rem', flexShrink: 0 }}>
                            {user?.name?.[0]}
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                            <div style={{ fontWeight: 600, fontSize: '.82rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                            <div style={{ color: 'var(--text-3)', fontSize: '.72rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="btn btn-ghost btn-sm w-full"><LogOut />Logout</button>
                </div>
            </aside>

            {/* Main */}
            <div className="main-area">
                {/* Loud Active SOS alert for Admin/Warden */}
                {sosActive && (
                    <div className="sos-banner">
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            🚨 <strong>EMERGENCY SOS SIREN ACTIVE!</strong> A student has triggered an distress alarm!
                        </span>
                        {(user?.role === 'warden' || user?.role === 'admin') && (
                            <button className="btn btn-success btn-sm" onClick={() => { resolveSOS(); toast.success('SOS resolved.'); }}>
                                Resolve Siren Alert
                            </button>
                        )}
                    </div>
                )}

                <header className="topbar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {/* Hamburger mobile menu button */}
                        <button
                            className="mobile-toggle-btn"
                            onClick={() => setMobileOpen(true)}
                            style={{ display: 'none', background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer', padding: 4 }}
                        >
                            <Menu size={22} />
                        </button>
                        <span style={{ fontWeight: 600, color: 'var(--text-2)', fontSize: '.875rem' }}>
                            HMS Pro &bull; {currentBranch === 'Colombo' ? 'Colombo City' : 'Kandy Hillside'} Branch
                        </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        {/* Theme switcher */}
                        <button
                            onClick={toggleTheme}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)' }}
                            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                        >
                            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                        </button>

                        {/* Notification bell */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative' }} ref={bellRef}>
                            <button onClick={() => setShowNotif(v => !v)} style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)', display: 'flex', alignItems: 'center' }}>
                                <Bell size={20} />
                                {count > 0 && (
                                    <span style={{ position: 'absolute', top: -4, right: -4, background: 'var(--danger)', color: '#fff', borderRadius: '99px', width: 16, height: 16, fontSize: '.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{count}</span>
                                )}
                            </button>
                            {showNotif && <NotificationPanel userId={user?.id} />}
                        </div>
                    </div>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>
            </div>

            {/* FAQ Chatbot bubble */}
            <AIFAQChatbot />
        </div>
    );
}
