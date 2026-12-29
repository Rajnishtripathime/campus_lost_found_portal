import { useEffect, useState } from "react";

import { ShieldCheck } from "lucide-react";

import api from "../api/axios";

import ClaimCard from "../components/ClaimCard";

const ReceivedClaims = () => {

    const [claims, setClaims] = useState([]);

    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);

    const [busyId, setBusyId] = useState(null);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");

    const loadClaims = async () => {

        const response = await api.get(
            "/claims/received"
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
                    "Unable to load received claims"
                );

            } finally {

                setLoading(false);
            }
        };

        fetchClaims();

    }, []);

    const reviewClaim = async (
        id,
        status,
        reviewMessage
    ) => {

        if (busyId) return;

        setBusyId(id);
        setError("");
        setMessage("");

        try {

            const response = await api.patch(
                `/claims/${id}/review`,
                {
                    status,
                    reviewMessage
                }
            );

            setMessage(response.data.message);

            try {

                await loadClaims();

            } catch {

                setError(
                    "Review was saved. Refresh the page to see the latest claim statuses."
                );
            }

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to review claim. Refresh before retrying."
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

                <h1>Received claims</h1>

                <p>
                    Review ownership requests
                    for the items you found.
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
                    Loading received claims...
                </div>

            ) : filteredClaims.length === 0 ? (

                <div className="empty-state">

                    <ShieldCheck size={50} />

                    <h3>No claims found</h3>

                    <p>
                        Ownership requests from
                        other students will appear here.
                    </p>

                </div>

            ) : (

                <div className="claims-grid">

                    {filteredClaims.map(claim => (

                        <ClaimCard
                            key={claim._id}
                            claim={claim}
                            mode="received"
                            onReview={reviewClaim}
                            busy={Boolean(busyId)}
                        />

                    ))}

                </div>

            )}

        </main>
    );
};

export default ReceivedClaims;