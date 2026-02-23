import { useState, useEffect } from 'react';
import { getColours, createColour } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiDroplet } from 'react-icons/fi';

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

const SEED_COLOURS = [
    { id: 1, name: 'Crimson', created_date: '2026-01-10' },
    { id: 2, name: 'Navy', created_date: '2026-01-12' },
    { id: 3, name: 'Emerald', created_date: '2026-01-15' },
    { id: 4, name: 'Gold', created_date: '2026-01-18' },
    { id: 5, name: 'Lavender', created_date: '2026-01-20' },
    { id: 6, name: 'Coral', created_date: '2026-01-25' },
    { id: 7, name: 'Teal', created_date: '2026-02-01' },
    { id: 8, name: 'Charcoal', created_date: '2026-02-05' },
    { id: 9, name: 'Ivory', created_date: '2026-02-08' },
    { id: 10, name: 'Amber', created_date: '2026-02-10' },
    { id: 11, name: 'Slate', created_date: '2026-02-12' },
    { id: 12, name: 'Rose', created_date: '2026-02-15' },
];

export default function Colours() {
    const [colours, setColours] = useState(SEED_COLOURS);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newColourName, setNewColourName] = useState('');
    const [creating, setCreating] = useState(false);
    const { addToast } = useToast();

    const fetchColours = async () => {
        setLoading(true);
        try {
            const result = await getColours();
            if (result.colours && result.colours.length > 0) {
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

    const handleCreate = async (e) => {
        e.preventDefault();
        const name = newColourName.trim();

        if (!name) {
            addToast('Colour name is required', 'error');
            return;
        }
        if (name.length > 10) {
            addToast('Colour name must be 10 characters or fewer', 'error');
            return;
        }
        setCreating(true);
        try {
            await createColour(name);

            addToast('Colour created successfully!', 'success');
            setNewColourName('');
            setShowModal(false);

            // Refresh the list from the database so we have the real ID and CreatedDate
            await fetchColours(); 
        } catch (error) {
            console.error("Create Error:", error);
            addToast(error.response?.data?.message || 'Failed to create colour', 'error');
        } finally {
            setCreating(false);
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
                <button className="btn btn-add" onClick={() => setShowModal(true)}>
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
                            <h2>New Colour</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label htmlFor="modal-colour-name">Colour Name</label>
                                <input
                                    id="modal-colour-name"
                                    type="text"
                                    placeholder="e.g. Crimson"
                                    value={newColourName}
                                    onChange={(e) => setNewColourName(e.target.value)}
                                    maxLength={10}
                                    required
                                    autoFocus
                                />
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                                    {newColourName.trim() && (
                                        <span style={{
                                            display: 'inline-block',
                                            width: 20, height: 20,
                                            borderRadius: '50%',
                                            background: getSwatchColor(newColourName),
                                            border: '2px solid #e8dffe',
                                            flexShrink: 0,
                                        }} />
                                    )}
                                    <div className="char-count" style={{ marginTop: 0 }}>{newColourName.length}/10</div>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-create" disabled={creating}>
                                {creating ? <span className="spinner" /> : 'Create Colour'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
