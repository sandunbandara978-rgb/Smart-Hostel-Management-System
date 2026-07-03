import { useState } from 'react';
import { getAll, addItem, updateItem, deleteItem, KEYS } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Plus, X, Pencil, Trash2, QrCode } from 'lucide-react';

const empty = { name: '', email: '', phone: '', course: '', year: 1, roomId: '', active: true };

export default function StudentManagement() {
    const { currentBranch } = useAuth();
    const [students, setStudents] = useState(() => getAll(KEYS.STUDENTS));
    const [rooms] = useState(() => getAll(KEYS.ROOMS));
    const [modal, setModal] = useState(null); // null | 'add' | 'edit'
    const [form, setForm] = useState(empty);
    const [editId, setEditId] = useState(null);

    // Search and Pagination states
    const [searchText, setSearchText] = useState('');
    const [courseFilter, setCourseFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedStudentForCard, setSelectedStudentForCard] = useState(null);
    const itemsPerPage = 5;

    const reload = () => setStudents(getAll(KEYS.STUDENTS));
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const openAdd = () => { setForm(empty); setModal('add'); };
    const openEdit = (s) => { setForm({ name: s.name, email: s.email, phone: s.phone, course: s.course, year: s.year, roomId: s.roomId || '', active: s.active }); setEditId(s.id); setModal('edit'); };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (modal === 'add') {
            addItem(KEYS.STUDENTS, { id: `s${Date.now()}`, ...form, branch: currentBranch, year: Number(form.year), userId: null });
            toast.success('Student added!');
        } else {
            updateItem(KEYS.STUDENTS, editId, { ...form, year: Number(form.year) });
            toast.success('Student updated!');
        }
        setModal(null); reload();
    };

    const handleDelete = (id) => {
        if (!confirm('Remove this student?')) return;
        deleteItem(KEYS.STUDENTS, id);
        toast.success('Student removed');
        reload();
    };

    // Filter student records by branch
    const branchFiltered = students.filter(s => s.branch === currentBranch);

    // Apply search and dropdown filters
    const processedStudents = branchFiltered
        .filter(s => s.name.toLowerCase().includes(searchText.toLowerCase()) || s.email.toLowerCase().includes(searchText.toLowerCase()))
        .filter(s => courseFilter === 'all' || s.course?.toLowerCase().includes(courseFilter.toLowerCase()))
        .filter(s => statusFilter === 'all' || (statusFilter === 'active' && s.active) || (statusFilter === 'inactive' && !s.active));

    // Calculate pagination slices
    const totalItems = processedStudents.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

    // Auto reset page index pointer if content shrinks
    const verifiedPage = currentPage > totalPages ? totalPages : currentPage;
    const paginatedStudents = processedStudents.slice((verifiedPage - 1) * itemsPerPage, verifiedPage * itemsPerPage);

    // Unique courses list for filter dropdown
    const courses = Array.from(new Set(branchFiltered.map(s => s.course).filter(Boolean)));

    // Mock QR helper
    const getQrGrid = () => {
        const grid = [];
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const isBlack = (r % 3 === 0 && c % 2 === 0) || (r < 3 && c < 3) || (r > 5 && c < 3) || (r < 3 && c > 5) || Math.random() > 0.65;
                grid.push({ r, c, isBlack });
            }
        }
        return grid;
    };

    return (
        <div>
            <div className="page-header flex flex-between items-center">
                <div>
                    <h1>Student Management ({currentBranch} Branch)</h1>
                    <p>Manage registered hostel students</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}><Plus />Add Student</button>
            </div>

            {/* Filters panel */}
            <div className="card mb-4" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 200 }}>
                    <label className="form-label" style={{ fontSize: '.75rem' }}>Search by Name / Email</label>
                    <input
                        className="form-input"
                        value={searchText}
                        onChange={e => { setSearchText(e.target.value); setCurrentPage(1); }}
                        placeholder="Type student name or email..."
                    />
                </div>
                <div className="form-group" style={{ margin: 0, width: 160 }}>
                    <label className="form-label" style={{ fontSize: '.75rem' }}>Course Filter</label>
                    <select
                        className="form-select"
                        value={courseFilter}
                        onChange={e => { setCourseFilter(e.target.value); setCurrentPage(1); }}
                    >
                        <option value="all">All Courses</option>
                        {courses.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="form-group" style={{ margin: 0, width: 140 }}>
                    <label className="form-label" style={{ fontSize: '.75rem' }}>Status Filter</label>
                    <select
                        className="form-select"
                        value={statusFilter}
                        onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
            </div>

            <div className="card">
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th><th>Email</th><th>Course</th><th>Year</th><th>Room</th><th>Status</th><th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedStudents.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: 24, color: 'var(--text-3)' }}>
                                        No students found matching current inputs.
                                    </td>
                                </tr>
                            ) : (
                                paginatedStudents.map(s => {
                                    const room = rooms.find(r => r.id === s.roomId);
                                    return (
                                        <tr key={s.id} className="fade-in">
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '.78rem', color: 'var(--accent)' }}>
                                                        {s.name[0]}
                                                    </div>
                                                    <span style={{ fontWeight: 600 }}>{s.name}</span>
                                                </div>
                                            </td>
                                            <td style={{ color: 'var(--text-2)' }}>{s.email}</td>
                                            <td>{s.course || '—'}</td>
                                            <td>Year {s.year}</td>
                                            <td>
                                                {room ? (
                                                    <span className="badge badge-info">{room.block}-{room.number}</span>
                                                ) : (
                                                    <span style={{ color: 'var(--text-3)', fontSize: '0.78rem' }}>Unassigned</span>
                                                )}
                                            </td>
                                            <td><span className={`badge ${s.active ? 'badge-success' : 'badge-neutral'}`}>{s.active ? 'Active' : 'Inactive'}</span></td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <button
                                                        className="btn btn-ghost btn-sm"
                                                        onClick={() => setSelectedStudentForCard(s)}
                                                        title="View Hostel ID Card"
                                                        style={{ color: 'var(--accent-2)', borderColor: 'rgba(124, 58, 237, 0.15)' }}
                                                    >
                                                        <QrCode size={13} />
                                                    </button>
                                                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(s)}><Pencil size={13} /></button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}><Trash2 size={13} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="pagination">
                        <span className="pagination-info">
                            Showing page <strong>{verifiedPage}</strong> of {totalPages} ({totalItems} students total)
                        </span>
                        <div className="pagination-controls">
                            <button
                                className="pagination-btn"
                                disabled={verifiedPage === 1}
                                onClick={() => setCurrentPage(verifiedPage - 1)}
                            >
                                Previous
                            </button>
                            <button
                                className="pagination-btn"
                                disabled={verifiedPage === totalPages}
                                onClick={() => setCurrentPage(verifiedPage + 1)}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Student ID Card Viewer Modal */}
            {selectedStudentForCard && (
                <div className="modal-overlay" onClick={() => setSelectedStudentForCard(null)}>
                    <div className="modal" style={{ maxWidth: 360, padding: 0, overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
                        <div style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))', padding: '24px 20px', color: '#fff', textAlign: 'center', position: 'relative' }}>
                            <button style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }} onClick={() => setSelectedStudentForCard(null)}>
                                <X size={18} />
                            </button>
                            <div style={{ width: 68, height: 68, borderRadius: '50%', background: '#fff', color: 'var(--accent-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 700, margin: '0 auto 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
                                {selectedStudentForCard.name[0]}
                            </div>
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>HMS Student ID</h2>
                            <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(255,255,255,0.7)' }}>
                                {selectedStudentForCard.branch || currentBranch} Campus
                            </span>
                        </div>

                        <div style={{ padding: '24px 20px', textAlign: 'center', background: 'var(--bg-2)' }}>
                            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>{selectedStudentForCard.name}</div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem', marginTop: 4 }}>ID: STU-{selectedStudentForCard.id.toUpperCase()}</div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem' }}>
                                Room: {rooms.find(r => r.id === selectedStudentForCard.roomId) ? `${rooms.find(r => r.id === selectedStudentForCard.roomId).block}-${rooms.find(r => r.id === selectedStudentForCard.roomId).number}` : '—'}
                            </div>
                            <div style={{ color: 'var(--text-2)', fontSize: '0.78rem', marginBottom: 20 }}>{selectedStudentForCard.phone || 'No phone number'}</div>

                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
                                {/* Dynamic QR Code */}
                                <div style={{ padding: 6, background: '#fff', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
                                    <svg width="84" height="84" viewBox="0 0 9 9">
                                        {getQrGrid().map((p, idx) => (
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
                                    <span style={{ fontSize: '0.48rem', letterSpacing: 0.5, color: '#161b22', fontWeight: 700, marginTop: 4 }}>STU-{selectedStudentForCard.id.toUpperCase()}</span>
                                </div>
                            </div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-3)', marginTop: 14 }}>
                                Gate clearance barcode & QR card check
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {modal && (
                <div className="modal-overlay" onClick={() => setModal(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{modal === 'add' ? 'Add Student' : 'Edit Student'}</h2>
                            <button className="modal-close" onClick={() => setModal(null)}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} required /></div>
                            <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} required /></div>
                            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
                            <div className="grid-2">
                                <div className="form-group"><label className="form-label">Course</label><input className="form-input" value={form.course} onChange={e => set('course', e.target.value)} /></div>
                                <div className="form-group"><label className="form-label">Year</label><input className="form-input" type="number" min="1" max="6" value={form.year} onChange={e => set('year', e.target.value)} /></div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Assign Room</label>
                                <select className="form-select" value={form.roomId} onChange={e => set('roomId', e.target.value)}>
                                    <option value="">-- Unassigned --</option>
                                    {rooms.filter(r => r.branch === currentBranch).map(r => <option key={r.id} value={r.id}>{r.block}-{r.number} ({r.occupants.length}/{r.capacity})</option>)}
                                </select>
                            </div>
                            <button className="btn btn-primary btn-full">{modal === 'add' ? 'Add Student' : 'Save Changes'}</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
