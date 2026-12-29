import { useEffect, useState } from "react";

import {
    useParams,
    Link
} from "react-router-dom";

import {
    Package,
    MapPin,
    CalendarDays,
    UserRound,
    ArrowLeft,
    ScanSearch
} from "lucide-react";

import api from "../api/axios";

import { useAuth } from "../context/AuthContext";

const ItemDetails = () => {

    const { id } = useParams();

    const { user } = useAuth();

    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        const fetchItem = async () => {

            setLoading(true);
            setError("");
            setItem(null);

            try {

                const response = await api.get(
                    `/items/${id}`,
                    {
                        signal: controller.signal
                    }
                );

                setItem(response.data.item);

            } catch (error) {

                if (!controller.signal.aborted) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to load item"
                    );
                }

            } finally {

                if (!controller.signal.aborted) {

                    setLoading(false);
                }
            }
        };

        fetchItem();

        return () => controller.abort();

    }, [id]);

    if (loading) {

        return (

            <div className="loading">
                Loading item...
            </div>
        );
    }

    if (error || !item) {

        return (

            <main className="container">

                <div className="error-message">
                    {error || "Item not found"}
                </div>

                <Link to="/browse">
                    Back to browse items
                </Link>

            </main>
        );
    }

    const ownerId =
        item.owner?._id || item.owner;

    const isOwner =
        String(ownerId) === String(user?._id);

    return (

        <main className="container">

            <Link
                to="/browse"
                className="back-link"
            >

                <ArrowLeft size={18} />

                Back to items

            </Link>

            <div className="details-layout">

                <div className="details-image">

                    {item.imageUrl ? (

                        <img
                            src={item.imageUrl}
                            alt={item.title}
                        />

                    ) : (

                        <div className="no-image">

                            <Package size={70} />

                            <p>Text-only report</p>

                        </div>
                    )}

                </div>

                <div className="details-content">

                    <div className="details-badges">

                        <span
                            className={`status-badge ${item.type}`}
                        >
                            {item.type}
                        </span>

                        <span
                            className={`status-badge ${item.status}`}
                        >
                            {item.status}
                        </span>

                    </div>

                    <h1>{item.title}</h1>

                    <p className="muted">
                        {item.category}
                    </p>

                    <h3>Description</h3>

                    <p className="full-description">

                        {item.description ||
                            "No description provided"}

                    </p>

                    <div className="item-detail-row">

                        <MapPin size={20} />

                        {item.location}

                    </div>

                    <div className="item-detail-row">

                        <CalendarDays size={20} />

                        {new Date(
                            item.date
                        ).toLocaleDateString("en-IN", {
                            timeZone: "UTC"
                        })}

                    </div>

                    <div className="item-detail-row">

                        <UserRound size={20} />

                        Reported by:{" "}
                        {item.owner?.name ||
                            "Unknown student"}

                    </div>

                    {isOwner &&
                        item.status === "available" && (

                        <div className="matching-panel">

                            <h3>AI matching</h3>

                            <p>
                                Discover potential matches
                                for this report.
                            </p>

                            <Link
                                to={`/matches?itemId=${id}`}
                                className="btn"
                            >

                                <ScanSearch size={20} />

                                View AI matches

                            </Link>

                        </div>

                    )}

                </div>

            </div>

        </main>
    );
};

export default ItemDetails;