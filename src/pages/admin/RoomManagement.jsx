import { useState } from 'react';
import { getAll, setAll, addItem, KEYS } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Plus, X, BedDouble, HelpCircle, Star, Sparkles } from 'lucide-react';

function OccBar({ occupied, capacity }) {
    const pct = capacity > 0 ? (occupied / capacity) * 100 : 0;
    const color = pct >= 100 ? 'var(--danger)' : pct >= 75 ? 'var(--warning)' : 'var(--success)';
    return (
        <div>
            <div className="occ-bar" style={{ marginBottom: 4 }}>
                <div className="occ-fill" style={{ width: `${pct}%`, background: color }} />
            </div>
            <span style={{ fontSize: '.72rem', color: 'var(--text-3)' }}>{occupied}/{capacity} occupants</span>
        </div>
    );
}

export default function RoomManagement() {
    const { currentBranch } = useAuth();
    const [rooms, setRooms] = useState(() => getAll(KEYS.ROOMS));
    const [students, setStudents] = useState(() => getAll(KEYS.STUDENTS));
    const [showAdd, setShowAdd] = useState(false);
    const [showAlloc, setShowAlloc] = useState(null); // roomId
    const [showWizard, setShowWizard] = useState(false);
    const [form, setForm] = useState({ block: '', number: '', capacity: 2, ac: true, studyHours: 'quiet', lifestyle: 'early-bird' });
    const [allocStudentId, setAllocStudentId] = useState('');

    // Wizard Preferences state
    const [wizardPref, setWizardPref] = useState({ ac: true, studyHours: 'quiet', lifestyle: 'early-bird' });
    const [wizardResults, setWizardResults] = useState([]);

    const reload = () => { setRooms(getAll(KEYS.ROOMS)); setStudents(getAll(KEYS.STUDENTS)); };

    const handleAddRoom = (e) => {
        e.preventDefault();
        if (rooms.find(r => r.block === form.block && r.number === form.number)) {
            toast.error('Room already exists'); return;
        }
        const currentBranch = localStorage.getItem(KEYS.HOSTEL_BRANCH) || 'Colombo';
        addItem(KEYS.ROOMS, {
            id: `r${Date.now()}`,
            branch: currentBranch,
            block: form.block,
            number: form.number,
            capacity: Number(form.capacity),
            occupants: [],
            preferences: {
                ac: form.ac,
                studyHours: form.studyHours,
                lifestyle: form.lifestyle
            }
        });
        toast.success('Room added!');
        setShowAdd(false);
        setForm({ block: '', number: '', capacity: 2, ac: true, studyHours: 'quiet', lifestyle: 'early-bird' });
        reload();
    };

    const handleAllocate = () => {
        if (!allocStudentId) { toast.error('Select a student'); return; }
        const roomList = getAll(KEYS.ROOMS);
        const room = roomList.find(r => r.id === showAlloc);
        if (room.occupants.length >= room.capacity) { toast.error('Room is full'); return; }
        if (room.occupants.includes(allocStudentId)) { toast.error('Student already in this room'); return; }

        const updatedRooms = roomList.map(r => ({
            ...r, occupants: r.occupants.filter(s => s !== allocStudentId)
        })).map(r => r.id === showAlloc ? { ...r, occupants: [...r.occupants, allocStudentId] } : r);
        setAll(KEYS.ROOMS, updatedRooms);

        const studs = getAll(KEYS.STUDENTS).map(s => s.id === allocStudentId ? { ...s, roomId: showAlloc } : s);
        setAll(KEYS.STUDENTS, studs);

        toast.success('Student allocated!');
        setShowAlloc(null); setAllocStudentId(''); reload();
    };

    const calculateRecommendations = () => {
        const list = rooms.filter(r => r.occupants.length < r.capacity);
        const scored = list.map(r => {
            let score = 0;
            if (r.preferences?.ac === wizardPref.ac) score += 1;
            if (r.preferences?.studyHours === wizardPref.studyHours) score += 1;
            if (r.preferences?.lifestyle === wizardPref.lifestyle) score += 1;
            const matchPct = Math.round((score / 3) * 100);
            return { ...r, matchPct };
        });
        // Sort by match rate descending
        const sorted = scored.sort((a, b) => b.matchPct - a.matchPct);
        setWizardResults(sorted);
    };

    const filteredRooms = rooms.filter(r => r.branch === currentBranch);
    const unassignedStudents = students.filter(s => s.active && s.branch === currentBranch);

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div>
                    <h1>Room Management ({currentBranch} Branch)</h1>
                    <p>Manage hostel rooms, occupant details, and lifestyle fits</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-ghost" onClick={() => { setShowWizard(true); setWizardResults([]); }} style={{ color: 'var(--accent-2)', borderColor: 'var(--accent-2)' }}>
                        <Sparkles size={15} /> Room Matcher Wizard
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus />Add Room</button>
                </div>
            </div>

            <div className="grid-3">
                {filteredRooms.map(room => (
                    <div className="card" key={room.id} style={{ display: 'flex', flexDirection: 'column' }}>
                        <div className="flex flex-between items-center mb-4">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <BedDouble size={18} color="var(--accent)" />
                                <span style={{ fontWeight: 700, fontSize: '1rem' }}>Room {room.block}-{room.number}</span>
                            </div>
                            <span className={`badge ${room.occupants.length >= room.capacity ? 'badge-danger' : 'badge-success'}`}>
                                {room.occupants.length >= room.capacity ? 'Full' : 'Available'}
                            </span>
                        </div>
                        <OccBar occupied={room.occupants.length} capacity={room.capacity} />

                        {/* Preferred Room Fit Tags */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '12px 0 6px' }}>
                            <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>{room.preferences?.ac ? '❄️ AC' : '💨 Non-AC'}</span>
                            <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>📚 {room.preferences?.studyHours} study</span>
                            <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>🐔 {room.preferences?.lifestyle === 'early-bird' ? 'Early' : 'Night'}</span>
                        </div>

                        <div style={{ marginTop: 8, fontSize: '.8rem', color: 'var(--text-2)', flex: 1 }}>
                            {room.occupants.length > 0 ? (
                                room.occupants.map(sid => {
                                    const s = students.find(st => st.id === sid);
                                    return s ? <div key={sid} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>👤 {s.name} ({s.course})</div> : null;
                                })
                            ) : <span style={{ color: 'var(--text-3)' }}>No occupants</span>}
                        </div>

                        <button className="btn btn-ghost btn-sm w-full mt-4" onClick={() => { setShowAlloc(room.id); setAllocStudentId(''); }}>
                            <Plus size={14} />Allocate Student
                        </button>
                    </div>
                ))}
            </div>

            {/* Add Room Modal */}
            {showAdd && (
                <div className="modal-overlay" onClick={() => setShowAdd(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Add New Room</h2>
                            <button className="modal-close" onClick={() => setShowAdd(false)}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleAddRoom}>
                            <div className="form-group">
                                <label className="form-label">Block Name</label>
                                <input className="form-input" value={form.block} onChange={e => setForm(f => ({ ...f, block: e.target.value.toUpperCase() }))} placeholder="e.g. A" required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Room Number</label>
                                <input className="form-input" value={form.number} onChange={e => setForm(f => ({ ...f, number: e.target.value }))} placeholder="e.g. 101" required />
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">Capacity</label>
                                    <input className="form-input" type="number" min="1" max="10" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">WiFi / Cooling Type</label>
                                    <select className="form-select" value={form.ac ? 'ac' : 'non-ac'} onChange={e => setForm(f => ({ ...f, ac: e.target.value === 'ac' }))}>
                                        <option value="ac">Air Conditioned</option>
                                        <option value="non-ac">Non-AC / Fan</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Study Atmosphere</label>
                                <select className="form-select" value={form.studyHours} onChange={e => setForm(f => ({ ...f, studyHours: e.target.value }))}>
                                    <option value="quiet">Strictly Quiet</option>
                                    <option value="moderate">Moderate Discussion allowed</option>
                                    <option value="loud">Social / Group studies</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Roommate Habit Fit</label>
                                <select className="form-select" value={form.lifestyle} onChange={e => setForm(f => ({ ...f, lifestyle: e.target.value }))}>
                                    <option value="early-bird">Early Birds</option>
                                    <option value="night-owl">Night Owls</option>
                                </select>
                            </div>
                            <button className="btn btn-primary btn-full mt-2">Create Room</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Room recommendation Wizard Modal */}
            {showWizard && (
                <div className="modal-overlay" onClick={() => setShowWizard(false)}>
                    <div className="modal" style={{ maxWidth: 540 }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>🌟 Room Recommendation Engine</h2>
                            <button className="modal-close" onClick={() => setShowWizard(false)}><X size={18} /></button>
                        </div>

                        <div className="card-sm mb-4" style={{ background: 'var(--bg-3)', border: '1px solid var(--border)' }}>
                            <div className="form-group">
                                <label className="form-label">Required Cooling Facility</label>
                                <select className="form-select" value={wizardPref.ac ? 'ac' : 'non-ac'} onChange={e => setWizardPref(f => ({ ...f, ac: e.target.value === 'ac' }))}>
                                    <option value="ac">Air Conditioned (Premium Room)</option>
                                    <option value="non-ac">Non-AC (Standard Room)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Study Environment Preference</label>
                                <select className="form-select" value={wizardPref.studyHours} onChange={e => setWizardPref(f => ({ ...f, studyHours: e.target.value }))}>
                                    <option value="quiet">Strictly Quiet / Silent Hours</option>
                                    <option value="moderate">Moderate / Normal Chatting</option>
                                    <option value="loud">Loud / Study Groups</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Sleeping Habitat Fit</label>
                                <select className="form-select" value={wizardPref.lifestyle} onChange={e => setWizardPref(f => ({ ...f, lifestyle: e.target.value }))}>
                                    <option value="early-bird">Early Bird (Wake up before 6 AM)</option>
                                    <option value="night-owl">Night Owl (Active past midnight)</option>
                                </select>
                            </div>
                            <button className="btn btn-success btn-full" onClick={calculateRecommendations}>Calculate Best Room Matches</button>
                        </div>

                        {wizardResults.length > 0 && (
                            <div>
                                <h3 style={{ fontSize: '0.85rem', marginBottom: 10, textTransform: 'uppercase', color: 'var(--text-3)' }}>RECOMMENDED MATCHES</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
                                    {wizardResults.map(r => (
                                        <div key={r.id} className="card-sm flex flex-between items-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                                            <div>
                                                <strong>Room {r.block}-{r.number}</strong>
                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-2)' }}>
                                                    Capacity: {r.occupants.length}/{r.capacity} occupied
                                                </div>
                                            </div>
                                            <span className="badge badge-success" style={{ fontSize: '0.8rem' }}>{r.matchPct}% Fit Match</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {wizardResults.length === 0 && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', textAlign: 'center', padding: 20 }}>Select preferences and click calculate.</div>
                        )}
                    </div>
                </div>
            )}

            {/* Allocate Student Modal */}
            {showAlloc && (
                <div className="modal-overlay" onClick={() => setShowAlloc(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Allocate Student</h2>
                            <button className="modal-close" onClick={() => setShowAlloc(null)}><X size={18} /></button>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Select Student</label>
                            <select className="form-select" value={allocStudentId} onChange={e => setAllocStudentId(e.target.value)}>
                                <option value="">-- Select --</option>
                                {unassignedStudents.map(s => <option key={s.id} value={s.id}>{s.name} ({s.course})</option>)}
                            </select>
                        </div>
                        <button className="btn btn-primary btn-full mt-4" onClick={handleAllocate}>Allocate</button>
                    </div>
                </div>
            )}
        </div>
    );
}
