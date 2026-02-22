import { useState, useEffect } from 'react';
import { getColours, createColour } from '../services/api';
import { useToast } from '../components/Toast';
import { FiPlus, FiX, FiDroplet } from 'react-icons/fi';

export default function Colours() {
    const [colours, setColours] = useState([]);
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

            {/* Colour List */}
            {loading ? (
                <div className="colour-loading">
                    <span className="spinner spinner-dark"></span>
                    <p>Loading colours...</p>
                </div>
            ) : colours.length === 0 ? (
                <div className="colour-empty">
                    <FiDroplet size={48} />
                    <h3>No colours yet</h3>
                    <p>Click "+ Add" to create your first colour.</p>
                </div>
            ) : (
                <div className="colour-grid">
                    {colours.map((colour) => (
                        <div className="colour-card" key={colour.id}>
                            <div className="colour-swatch">
                                <FiDroplet size={24} />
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

            {/* Modal */}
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
                                <div className="char-count">{newColourName.length}/10</div>
                            </div>
                            <button type="submit" className="btn btn-create" disabled={creating}>
                                {creating ? <span className="spinner"></span> : 'Create Colour'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
