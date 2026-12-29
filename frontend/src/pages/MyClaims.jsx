import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { FileText } from "lucide-react";

import api from "../api/axios";

import ClaimCard from "../components/ClaimCard";

const MyClaims = () => {

    const [claims, setClaims] = useState([]);

    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);

    const [busyId, setBusyId] = useState(null);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");

    const loadClaims = async () => {

        const response = await api.get(
            "/claims/my-claims"
        );

        setClaims(response.data.claims);
    };

    useEffect(() => {

        const fetchClaims = async () => {

            try {

                await loadClaims();

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to load claims"
                );

            } finally {

                setLoading(false);
            }
        };

        fetchClaims();

    }, []);

    const confirmRecovery = async (id) => {

        if (busyId) return;

        setBusyId(id);
        setError("");
        setMessage("");

        try {

            const response = await api.patch(
                `/claims/${id}/recover`
            );

            setMessage(response.data.message);

            try {

                await loadClaims();

            } catch {

                setError(
                    "Recovery was confirmed. Refresh the page to see the latest status."
                );
            }

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to confirm recovery. Refresh before retrying."
            );

        } finally {

            setBusyId(null);
        }
    };

    const filteredClaims = claims.filter(claim => {

        return !status || claim.status === status;
    });

    return (

        <main className="container">

            <div className="page-heading">

                <h1>My claims</h1>

                <p>
                    Track your ownership claims
                    and confirm item recovery.
                </p>

            </div>

            <div className="filter-tabs">

                {[
                    "",
                    "pending",
                    "approved",
                    "rejected",
                    "recovered"
                ].map(value => (

                    <button
                        key={value}
                        className={
                            status === value
                                ? "filter-tab active"
                                : "filter-tab"
                        }
                        onClick={() => setStatus(value)}
                    >

                        {value || "All claims"}

                    </button>

                ))}

            </div>

            {error && (

                <div className="error-message">
                    {error}
                </div>
            )}

            {message && (

                <div
                    className="success-message"
                    role="status"
                >
                    {message}
                </div>
            )}

            {loading ? (

                <div className="loading">
                    Loading your claims...
                </div>

            ) : filteredClaims.length === 0 ? (

                <div className="empty-state">

                    <FileText size={50} />

                    <h3>No claims found</h3>

                    <p>

                        Your submitted ownership
                        claims will appear here.

                    </p>

                    <Link
                        to="/matches"
                        className="btn"
                    >
                        View AI matches
                    </Link>

                </div>

            ) : (

                <div className="claims-grid">

                    {filteredClaims.map(claim => (

                        <ClaimCard
                            key={claim._id}
                            claim={claim}
                            mode="submitted"
                            onRecover={confirmRecovery}
                            busy={Boolean(busyId)}
                        />

                    ))}

                </div>

            )}

        </main>
    );
};

export default MyClaims;