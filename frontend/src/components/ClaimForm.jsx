import { useState } from "react";
import api from "../api/axios";

const ClaimForm = ({ matchId, onSuccess, onCancel }) => {

    const [evidence, setEvidence] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading) return;

        setError("");

        if (evidence.trim().length < 20) {

            setError(
                "Please provide at least 20 characters of evidence."
            );

            return;
        }

        setLoading(true);

        try {

            const response = await api.post("/claims", {
                matchId,
                evidence: evidence.trim()
            });

            onSuccess(response.data.claim);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to submit claim. Refresh before retrying."
            );

        } finally {

            setLoading(false);
        }
    };

    return (

        <form
            className="claim-form"
            onSubmit={handleSubmit}
        >

            <h3>Ownership verification</h3>

            <p>
                Describe unique features or contents
                that only the actual owner would know.
                Your evidence will be shared privately
                with the finder.
            </p>

            {error && (

                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="form-group">

                <label htmlFor={`evidence-${matchId}`}>
                    Ownership evidence
                </label>

                <textarea
                    id={`evidence-${matchId}`}
                    value={evidence}
                    onChange={e =>
                        setEvidence(e.target.value)
                    }
                    placeholder="Describe unique marks, scratches or contents..."
                    rows={4}
                    minLength={20}
                    maxLength={2000}
                    disabled={loading}
                    required
                />

            </div>

            <div className="claim-actions">

                <button
                    type="submit"
                    className="btn"
                    disabled={loading}
                >

                    {loading
                        ? "Submitting..."
                        : "Submit claim"}

                </button>

                <button
                    type="button"
                    className="btn-secondary"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>

            </div>

        </form>
    );
};

export default ClaimForm;