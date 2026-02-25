import { useState, useEffect } from 'react';
import { getColours, createColour, updateColour, deleteColour } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiDroplet, FiEdit2, FiTrash2 } from 'react-icons/fi';

// Maps common colour names to CSS colour values for the swatch dot
const COLOUR_MAP = {
    red: '#E05C60', crimson: '#DC143C', scarlet: '#FF2400',
    blue: '#4C9FE0', navy: '#001F5B', sky: '#87CEEB', cobalt: '#0047AB',
    green: '#52C952', emerald: '#50C878', olive: '#808000', mint: '#98FF98',
    yellow: '#F0B429', gold: '#FFD700', amber: '#FFBF00',
    purple: '#BFA7FE', violet: '#8F00FF', lavender: '#E6E6FA', lilac: '#C8A2C8',
    pink: '#FFA1A4', rose: '#FF007F', blush: '#DE5D83', coral: '#FF6B6B',
    orange: '#FFA552', peach: '#FFCBA4', apricot: '#FBCEB1',
    brown: '#A0522D', tan: '#D2B48C', beige: '#F5F5DC', khaki: '#C3B091',
    white: '#F0F0F0', cream: '#FFFDD0', ivory: '#FFFFF0',
    black: '#2C2C2C', charcoal: '#36454F', slate: '#708090', grey: '#9E9E9E', gray: '#9E9E9E',
    teal: '#9DE6F1', cyan: '#00BCD4', turquoise: '#40E0D0',
};

function getSwatchColor(name = '') {
    const lower = name.toLowerCase().trim();
    if (COLOUR_MAP[lower]) return COLOUR_MAP[lower];
    // try partial match
    for (const [key, val] of Object.entries(COLOUR_MAP)) {
        if (lower.includes(key)) return val;
    }
    // generate a deterministic hue from the name
    let hash = 0;
    for (const c of lower) hash = c.charCodeAt(0) + ((hash << 5) - hash);
    return `hsl(${Math.abs(hash) % 360}, 65%, 60%)`;
}

export default function Colours() {
    const [colours, setColours] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
    const [selectedColour, setSelectedColour] = useState(null);
    const [colourName, setColourName] = useState('');
    const [processing, setProcessing] = useState(false);
    const { addToast } = useToast();

    const fetchColours = async () => {
        setLoading(true);
        try {
            const result = await getColours();
            if (result.colours) {
                setColours(result.colours);
            }
        } catch (error) {
            console.error("API Error:", error);
            addToast('Failed to fetch colours from server', 'error');
            setColours([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchColours();
    }, []);

    const openCreateModal = () => {
        setModalMode('create');
        setColourName('');
        setSelectedColour(null);
        setShowModal(true);
    };

    const openEditModal = (colour) => {
        setModalMode('edit');
        setColourName(colour.name);
        setSelectedColour(colour);
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const name = colourName.trim();

        if (!name) {
            addToast('Colour name is required', 'error');
            return;
        }
        if (name.length > 10) {
            addToast('Colour name must be 10 characters or fewer', 'error');
            return;
        }

        setProcessing(true);
        try {
            if (modalMode === 'create') {
                await createColour(name);
                addToast('Colour created successfully!', 'success');
            } else {
                await updateColour(selectedColour.id, name);
                addToast('Colour updated successfully!', 'success');
            }

            setColourName('');
            setShowModal(false);
            await fetchColours();
        } catch (error) {
            console.error("Action Error:", error);
            addToast(error.message || 'Failed to process request', 'error');
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this colour?')) return;

        try {
            await deleteColour(id);
            addToast('Colour deleted successfully', 'success');
            await fetchColours();
        } catch (error) {
            console.error("Delete Error:", error);
            addToast('Failed to delete colour', 'error');
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Colours</h1>
                    <p>Manage colour options for your products.</p>
                </div>
                <button className="btn btn-add" onClick={openCreateModal}>
                    <FiPlus size={18} />
                    Add
                </button>
            </div>

            {loading ? (
                <div className="colour-loading">
                    <span className="spinner spinner-dark" />
                    <p>Loading colours…</p>
                </div>
            ) : colours.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon"><FiDroplet /></div>
                    <h3>No colours yet</h3>
                    <p>Click &quot;+ Add&quot; to create your first colour.</p>
                </div>
            ) : (
                <div className="colour-grid">
                    {colours.map((colour) => (
                        <div className="colour-card" key={colour.id}>
                            <div
                                className="colour-swatch"
                                style={{ background: getSwatchColor(colour.name) }}
                            >
                                <div className="colour-swatch-dot" style={{ background: getSwatchColor(colour.name) }} />
                                <div className="card-actions">
                                    <button className="action-btn edit" onClick={() => openEditModal(colour)} title="Edit">
                                        <FiEdit2 size={14} />
                                    </button>
                                    <button className="action-btn delete" onClick={() => handleDelete(colour.id)} title="Delete">
                                        <FiTrash2 size={14} />
                                    </button>
                                </div>
                            </div>
                            <div className="colour-info">
                                <h3>{colour.name}</h3>
                                <span className="colour-date">{formatDate(colour.created_date)}</span>
                            </div>
                            <div className="colour-id">#{colour.id}</div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{modalMode === 'create' ? 'New Colour' : 'Edit Colour'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="modal-colour-name">Colour Name</label>
                                <input
                                    id="modal-colour-name"
                                    type="text"
                                    placeholder="e.g. Crimson"
                                    value={colourName}
                                    onChange={(e) => setColourName(e.target.value)}
                                    maxLength={10}
                                    required
                                    autoFocus
                                />
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                                    {colourName.trim() && (
                                        <span style={{
                                            display: 'inline-block',
                                            width: 20, height: 20,
                                            borderRadius: '50%',
                                            background: getSwatchColor(colourName),
                                            border: '2px solid #e8dffe',
                                            flexShrink: 0,
                                        }} />
                                    )}
                                    <div className="char-count" style={{ marginTop: 0 }}>{colourName.length}/10</div>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-create" disabled={processing}>
                                {processing ? <span className="spinner" /> : modalMode === 'create' ? 'Create Colour' : 'Update Colour'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
