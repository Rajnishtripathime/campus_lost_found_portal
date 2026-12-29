import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Package,
    UserRound,
    CalendarDays,
    Lock,
    CheckCircle,
    XCircle
} from "lucide-react";

const ClaimCard = ({
    claim,
    mode,
    onReview,
    onRecover,
    busy = false
}) => {

    const [reviewMessage, setReviewMessage] =
        useState("");

    const isReceived = mode === "received";

    const foundItem = claim.foundItem;
    const lostItem = claim.lostItem;

    const handleReview = (status) => {

        const confirmed = window.confirm(
            `Are you sure you want to ${status === "approved"
                ? "approve"
                : "reject"} this claim?`
        );

        if (!confirmed) return;

        onReview(
            claim._id,
            status,
            reviewMessage.trim()
        );
    };

    const handleRecovery = () => {

        const confirmed = window.confirm(
            "Have you physically received your lost item?"
        );

        if (!confirmed) return;

        onRecover(claim._id);
    };

    return (

        <article className="claim-card">

            <div className="claim-card-header">

                <div className="claim-item-image">

                    {foundItem?.imageUrl ? (

                        <img
                            src={foundItem.imageUrl}
                            alt={foundItem.title}
                        />

                    ) : (

                        <Package size={40} />

                    )}

                </div>

                <div className="claim-item-info">

                    <h3>
                        {foundItem?.title ||
                            "Found report unavailable"}
                    </h3>

                    <p>
                        Lost report:{" "}
                        {lostItem?.title ||
                            "Report unavailable"}
                    </p>

                    <span
                        className={`claim-badge ${claim.status}`}
                    >
                        {claim.status}
                    </span>

                </div>

            </div>

            <div className="claim-person">

                <UserRound size={18} />

                {isReceived
                    ? `Claimant: ${
                        claim.claimant?.name ||
                        "Unknown student"
                    }`
                    : `Finder: ${
                        claim.finder?.name ||
                        "Unknown student"
                    }`
                }

            </div>

            <div className="claim-person">

                <CalendarDays size={18} />

                Submitted:{" "}
                {new Date(
                    claim.createdAt
                ).toLocaleDateString("en-IN")}

            </div>

            <div className="ownership-evidence">

                <h4>

                    <Lock size={16} />

                    Private ownership evidence

                </h4>

                <p>{claim.evidence}</p>

            </div>

            {claim.reviewMessage && (

                <div className="review-message">

                    <h4>Finder's review</h4>

                    <p>{claim.reviewMessage}</p>

                </div>
            )}

            {isReceived &&
                claim.status === "pending" && (

                <div className="review-section">

                    <div className="form-group">

                        <label
                            htmlFor={`review-${claim._id}`}
                        >
                            Review message (optional)
                        </label>

                        <textarea
                            id={`review-${claim._id}`}
                            value={reviewMessage}
                            onChange={e =>
                                setReviewMessage(
                                    e.target.value
                                )
                            }
                            placeholder="Enter verification remarks..."
                            rows={3}
                            maxLength={500}
                            disabled={busy}
                        />

                    </div>

                    <div className="claim-actions">

                        <button
                            className="btn"
                            disabled={busy}
                            onClick={() =>
                                handleReview("approved")
                            }
                        >

                            <CheckCircle size={18} />

                            Approve

                        </button>

                        <button
                            className="btn-danger"
                            disabled={busy}
                            onClick={() =>
                                handleReview("rejected")
                            }
                        >

                            <XCircle size={18} />

                            Reject

                        </button>

                    </div>

                </div>

            )}

            {!isReceived &&
                claim.status === "pending" && (

                <p className="claim-status-info">

                    Waiting for the finder to
                    review your ownership evidence.

                </p>

            )}

            {!isReceived &&
                claim.status === "approved" && (

                <div className="recovery-section">

                    <p>

                        Your claim has been approved.
                        Collect your item from the finder
                        at a safe campus location.

                    </p>

                    <button
                        className="btn btn-full"
                        disabled={busy}
                        onClick={handleRecovery}
                    >

                        <CheckCircle size={18} />

                        Confirm item recovery

                    </button>

                </div>

            )}

            {isReceived &&
                claim.status === "approved" && (

                <p className="claim-status-info">

                    Claim approved. Return the item
                    to the claimant and wait for
                    recovery confirmation.

                </p>

            )}

            {claim.status === "rejected" && (

                <p className="claim-status-info">

                    This ownership claim was rejected.

                </p>

            )}

            {claim.status === "recovered" && (

                <div className="recovered-message">

                    <CheckCircle size={20} />

                    Item successfully recovered.

                </div>

            )}

            {busy && (

                <p className="muted">
                    Processing request...
                </p>

            )}

            {foundItem?._id && (

                <Link
                    to={`/items/${foundItem._id}`}
                    className="btn-secondary btn-full"
                >

                    View found report

                </Link>

            )}

        </article>
    );
};

export default ClaimCard;