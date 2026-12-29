import { useEffect, useState } from "react";

import {
    Link,
    useSearchParams
} from "react-router-dom";

import {
    ScanSearch,
    RefreshCw
} from "lucide-react";

import api from "../api/axios";

import { useAuth } from "../context/AuthContext";

import MatchCard from "../components/MatchCard";

const Matches = () => {

    const { user } = useAuth();

    const [searchParams, setSearchParams] =
        useSearchParams();

    const selectedItem =
        searchParams.get("itemId") || "";

    const [items, setItems] = useState([]);
    const [matches, setMatches] = useState([]);
    const [claims, setClaims] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadData = async () => {

        const [
            itemsResponse,
            matchesResponse,
            claimsResponse,
            receivedResponse
        ] = await Promise.all([

            api.get("/items/my-items"),

            api.get("/matches/my-matches"),

            api.get("/claims/my-claims"),

            api.get("/claims/received")
        ]);

        setItems(
            itemsResponse.data.items.filter(
                item => item.status === "available"
            )
        );

        setMatches(matchesResponse.data.matches);

        setClaims([
            ...claimsResponse.data.claims,
            ...receivedResponse.data.claims
        ]);
    };

    useEffect(() => {

        const fetchData = async () => {

            try {

                await loadData();

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to load matches"
                );

            } finally {

                setLoading(false);
            }
        };

        fetchData();

    }, []);

    // Filter and rank matches
    const filteredMatches = matches

        .filter(match => {

            if (!selectedItem) return true;

            return (
                match.lostItem?._id === selectedItem ||
                match.foundItem?._id === selectedItem
            );
        })

        .sort(
            (a, b) => b.finalScore - a.finalScore
        );

    // Manually refresh matching
    const refreshMatches = async () => {

        if (!selectedItem || refreshing) return;

        setRefreshing(true);
        setError("");
        setMessage("");

        try {

            const response = await api.post(
                `/matches/${selectedItem}/refresh`
            );

            await loadData();

            setMessage(
                `${response.data.count} potential matches available.`
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to refresh matches"
            );

        } finally {

            setRefreshing(false);
        }
    };

    const handleClaimCreated = (claim) => {

        setClaims(prev => [...prev, claim]);

        setMessage(
            "Ownership claim submitted successfully."
        );
    };

    const getExistingClaim = (matchId) => {

        return claims.find(claim => {

            const claimMatchId =
                claim.match?._id || claim.match;

            return String(claimMatchId) ===
                String(matchId);
        });
    };

    return (

        <main className="container">

            <div className="page-heading">

                <h1>AI matches</h1>

                <p>
                    Discover potential matches for
                    your lost and found reports.
                </p>

            </div>

            <div className="matches-toolbar">

                <div className="form-group">

                    <label htmlFor="report-filter">
                        Select report
                    </label>

                    <select
                        id="report-filter"
                        value={selectedItem}
                        disabled={refreshing}
                        onChange={e => {

                            setMessage("");

                            if (e.target.value) {

                                setSearchParams({
                                    itemId: e.target.value
                                });

                            } else {

                                setSearchParams({});
                            }
                        }}
                    >

                        <option value="">
                            All my reports
                        </option>

                        {items.map(item => (

                            <option
                                key={item._id}
                                value={item._id}
                            >

                                {item.title} ({item.type})

                            </option>

                        ))}

                    </select>

                </div>

                <button
                    className="btn"
                    onClick={refreshMatches}
                    disabled={
                        loading ||
                        refreshing ||
                        !selectedItem ||
                        !items.some(
                            item => item._id === selectedItem
                        )
                    }
                >

                    <RefreshCw size={18} />

                    {refreshing
                        ? "Searching..."
                        : "Refresh matches"}

                </button>

            </div>

            <p className="matches-note">

                Select a report to refresh its matches.
                AI similarity scores are not proof of ownership.

            </p>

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
                    Loading AI matches...
                </div>

            ) : filteredMatches.length === 0 ? (

                <div className="empty-state">

                    <ScanSearch size={50} />

                    <h3>
                        {error
                            ? "No matches to display"
                            : "No potential matches found"}
                    </h3>

                    <p>
                        Potential matches will appear
                        when similar reports are discovered.
                    </p>

                    <Link
                        to="/report"
                        className="btn"
                    >
                        Report an item
                    </Link>

                </div>

            ) : (

                <>

                    <p className="result-count">

                        {filteredMatches.length}
                        {" "}potential matches

                    </p>

                    <div className="simple-matches-grid">

                        {filteredMatches.map(match => (

                            <MatchCard
                                key={match._id}
                                match={match}
                                userId={user?._id}
                                existingClaim={
                                    getExistingClaim(
                                        match._id
                                    )
                                }
                                onClaimCreated={
                                    handleClaimCreated
                                }
                            />

                        ))}

                    </div>

                </>
            )}

        </main>
    );
};

export default Matches;