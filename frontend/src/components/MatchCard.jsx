import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Package,
    MapPin,
    CalendarDays,
    ShieldCheck
} from "lucide-react";

import ClaimForm from "./ClaimForm";

const MatchCard = ({
    match,
    userId,
    existingClaim,
    onClaimCreated
}) => {

    const [showClaimForm, setShowClaimForm] =
        useState(false);

    const lostItem = match.lostItem;
    const foundItem = match.foundItem;

    if (!lostItem || !foundItem) {
        return null;
    }

    const lostOwnerId =
        lostItem.owner?._id || lostItem.owner;

    const foundOwnerId =
        foundItem.owner?._id || foundItem.owner;

    const isLostOwner =
        String(lostOwnerId) === String(userId);

    const isFoundOwner =
        String(foundOwnerId) === String(userId);

    if (!isLostOwner && !isFoundOwner) {
        return null;
    }

    // Identify the student's own report
    const myItem = isLostOwner
        ? lostItem
        : foundItem;

    // Identify the potential matching report
    const matchedItem = isLostOwner
        ? foundItem
        : lostItem;

    const score =
        (match.finalScore * 100).toFixed(1);

    const handleClaimSuccess = (claim) => {

        setShowClaimForm(false);

        onClaimCreated(claim);
    };

    return (

        <article className="simple-match-card">

            <div className="simple-match-image">

                {matchedItem.imageUrl ? (

                    <img
                        src={matchedItem.imageUrl}
                        alt={matchedItem.title}
                        loading="lazy"
                    />

                ) : (

                    <div className="no-image">

                        <Package size={50} />

                        <span>Text-only report</span>

                    </div>
                )}

                <span
                    className={`item-type ${matchedItem.type}`}
                >
                    {matchedItem.type}
                </span>

            </div>

            <div className="simple-match-content">

                <h3>{matchedItem.title}</h3>

                <p className="item-description">

                    {matchedItem.description ||
                        "No description provided"}

                </p>

                <div className="item-detail-row">

                    <MapPin size={16} />

                    {matchedItem.location}

                </div>

                <div className="item-detail-row">

                    <CalendarDays size={16} />

                    {new Date(
                        matchedItem.date
                    ).toLocaleDateString("en-IN", {
                        timeZone: "UTC"
                    })}

                </div>

                <div className="matched-report">

                    <small>Matches your report:</small>

                    <Link to={`/items/${myItem._id}`}>

                        {myItem.title}

                    </Link>

                </div>

                <div className="simple-match-score">

                    <span>AI match score</span>

                    <strong>{score}/100</strong>

                </div>

                {existingClaim ? (

                    <div className="claim-status">

                        Claim status: {existingClaim.status}

                    </div>

                ) : isLostOwner &&
                    match.status === "suggested" &&
                    !showClaimForm ? (

                    <button
                        className="btn btn-full"
                        onClick={() =>
                            setShowClaimForm(true)
                        }
                    >

                        <ShieldCheck size={18} />

                        Claim item

                    </button>

                ) : isFoundOwner ? (

                    <p className="finder-info">

                        Waiting for the lost item
                        reporter to submit a claim.

                    </p>

                ) : null}

                {showClaimForm && !existingClaim && (

                    <ClaimForm
                        matchId={match._id}
                        onSuccess={handleClaimSuccess}
                        onCancel={() =>
                            setShowClaimForm(false)
                        }
                    />

                )}

                <Link
                    to={`/items/${matchedItem._id}`}
                    className="btn-secondary btn-full"
                >

                    View item details

                </Link>

            </div>

        </article>
    );
};

export default MatchCard;