import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    Package,
    ScanSearch,
    CheckCircle,
    FileText,
    Bell,
    Search,
    PackagePlus
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api from "../api/axios";


const Dashboard = () => {

    const { user } = useAuth();

    const [stats, setStats] = useState({

        reports: 0,
        matches: 0,
        recovered: 0,
        claims: 0,
        notifications: 0
    });

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    useEffect(() => {

        const fetchDashboard = async () => {

            try {

                const [
                    itemsResponse,
                    matchesResponse,
                    claimsResponse,
                    notificationsResponse
                ] = await Promise.all([

                    api.get("/items/my-items"),

                    api.get("/matches/my-matches"),

                    api.get("/claims/my-claims"),

                    api.get("/notifications")
                ]);

                const items =
                    itemsResponse.data.items;

                setStats({

                    reports: items.length,

                    matches:
                        matchesResponse.data.count,

                    recovered: items.filter(
                        item => item.status === "recovered"
                    ).length,

                    claims:
                        claimsResponse.data.count,

                    notifications:
                        notificationsResponse.data.unreadCount
                });

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to load dashboard"
                );

            } finally {

                setLoading(false);
            }
        };

        fetchDashboard();

    }, []);


    const cards = [

        {
            title: "My reports",
            value: stats.reports,
            icon: Package
        },

        {
            title: "AI matches",
            value: stats.matches,
            icon: ScanSearch
        },

        {
            title: "Recovered reports",
            value: stats.recovered,
            icon: CheckCircle
        },

        {
            title: "My claims",
            value: stats.claims,
            icon: FileText
        },

        {
            title: "Unread notifications",
            value: stats.notifications,
            icon: Bell
        }
    ];


    return (

        <main className="container">

            <section className="hero">

                <p>STUDENT DASHBOARD</p>

                <h1>Welcome, {user?.name}!</h1>

                <p>
                    Recover your lost belongings using
                    AI-powered multimodal matching.
                </p>

            </section>

            <div className="quick-actions">

                <Link
                    to="/report?type=lost"
                    className="quick-action lost-action"
                >

                    <Search size={32} />

                    <div>

                        <h2>Report lost item</h2>

                        <p>Find your missing belongings</p>

                    </div>

                </Link>

                <Link
                    to="/report?type=found"
                    className="quick-action found-action"
                >

                    <PackagePlus size={32} />

                    <div>

                        <h2>Report found item</h2>

                        <p>Help another student recover an item</p>

                    </div>

                </Link>

            </div>

            {error && (

                <div className="error-message">
                    {error}
                </div>
            )}

            {loading ? (

                <div className="loading">
                    Loading dashboard...
                </div>

            ) : !error && (

                <div className="stats-grid">

                    {cards.map(card => {

                        const Icon = card.icon;

                        return (

                            <div
                                className="stat-card"
                                key={card.title}
                            >

                                <div className="stat-icon">
                                    <Icon size={24} />
                                </div>

                                <p>{card.title}</p>

                                <h2>{card.value}</h2>

                            </div>
                        );
                    })}

                </div>
            )}

            <section className="info-section">

                <h2>How CampusFind works</h2>

                <div className="steps-grid">

                    <div className="step-card">

                        <h3>01. Report</h3>

                        <p>
                            Submit a photograph,
                            description or both.
                        </p>

                    </div>

                    <div className="step-card">

                        <h3>02. AI matching</h3>

                        <p>
                            CLIP and vector search
                            discover similar items.
                        </p>

                    </div>

                    <div className="step-card">

                        <h3>03. Verify</h3>

                        <p>
                            Submit private ownership
                            evidence for verification.
                        </p>

                    </div>

                    <div className="step-card">

                        <h3>04. Recover</h3>

                        <p>
                            Collect your item and
                            confirm successful recovery.
                        </p>

                    </div>

                </div>

            </section>

        </main>
    );
};

export default Dashboard;
