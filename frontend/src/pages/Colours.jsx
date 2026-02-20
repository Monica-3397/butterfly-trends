import { useState } from 'react';
import { createColour } from '../services/api';
import { useToast } from '../components/Toast';

export default function Colours() {
    const [colourName, setColourName] = useState('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!colourName.trim()) {
            addToast('Colour name is required', 'error');
            return;
        }

        if (colourName.trim().length > 10) {
            addToast('Colour name must be 10 characters or fewer', 'error');
            return;
        }

        setLoading(true);
        try {
            const result = await createColour(colourName.trim());
            addToast(result.message || 'Colour created successfully!', 'success');
            setColourName('');
        } catch (err) {
            addToast(err.message || 'Failed to create colour', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-page">
            <div className="page-header">
                <h1>Colours</h1>
                <p>Add a new colour variant.</p>
            </div>

            <div className="form-card">
                <h2>New Colour</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="colour-name">Colour Name</label>
                        <input
                            id="colour-name"
                            type="text"
                            placeholder="e.g. Crimson"
                            value={colourName}
                            onChange={(e) => setColourName(e.target.value)}
                            maxLength={10}
                            required
                        />
                        <div className="char-count">{colourName.length}/10</div>
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <span className="spinner"></span> : 'Create Colour'}
                    </button>
                </form>
            </div>
        </div>
    );
}
