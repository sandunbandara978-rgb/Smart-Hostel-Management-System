import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Building2, Eye, EyeOff } from 'lucide-react';

const demoUsers = [
    { label: '🧑‍💼 Admin', email: 'admin@hostel.com', password: 'admin123' },
    { label: '🎓 Student', email: 'sandun@hostel.com', password: 'student123' },
    { label: '👮 Warden', email: 'warden@hostel.com', password: 'warden123' },
    { label: '👨‍👩‍👧 Parent', email: 'parent@hostel.com', password: 'parent123' },
];

const roleHome = { admin: '/admin', student: '/student', warden: '/warden', parent: '/parent' };

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = login(email, password);
            toast.success(`Welcome, ${user.name}!`);
            navigate(roleHome[user.role]);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const quickLogin = (demo) => {
        setEmail(demo.email);
        setPassword(demo.password);
        try {
            const user = login(demo.email, demo.password);
            toast.success(`Welcome, ${user.name}!`);
            navigate(roleHome[user.role]);
        } catch (err) {
            toast.error(err.message);
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg" />
            <div className="login-card">
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, background: 'rgba(79,142,247,0.15)', borderRadius: 16, marginBottom: 12 }}>
                        <Building2 size={28} color="var(--accent)" />
                    </div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>UoV Hostel</h1>
                    <p style={{ color: 'var(--text-2)', fontSize: '.87rem', marginTop: 4 }}>University of Vavuniya – Hostel Management System</p>
                </div>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div style={{ position: 'relative' }}>
                            <input className="form-input" type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required style={{ paddingRight: 38 }} />
                            <button type="button" onClick={() => setShowPass(v => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer' }}>
                                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: 4 }}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div style={{ marginTop: 24 }}>
                    <p style={{ textAlign: 'center', fontSize: '.75rem', color: 'var(--text-3)', marginBottom: 10 }}>— Quick Demo Login —</p>
                    <div className="quick-login-grid">
                        {demoUsers.map(d => (
                            <button key={d.email} className="quick-btn" onClick={() => quickLogin(d)}>{d.label}</button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
