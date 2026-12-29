import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    UserRound,
    Mail,
    GraduationCap,
    Package,
    Search,
    CheckCircle,
    FileText,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api from "../api/axios";

const Profile = () => {

    const { user } = useAuth();

    const [stats, setStats] = useState({

        totalReports: 0,
        lostReports: 0,
        foundReports: 0,
        recoveredReports: 0,
        submittedClaims: 0,
        receivedClaims: 0
    });

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    useEffect(() => {

        const fetchStats = async () => {

            try {

                const [
                    itemsResponse,
                    claimsResponse,
                    receivedResponse
                ] = await Promise.all([

                    api.get("/items/my-items"),

                    api.get("/claims/my-claims"),

                    api.get("/claims/received")
                ]);

                const items =
                    itemsResponse.data.items;

                setStats({

                    totalReports: items.length,

                    lostReports: items.filter(
                        item => item.type === "lost"
                    ).length,

                    foundReports: items.filter(
                        item => item.type === "found"
                    ).length,

                    recoveredReports: items.filter(
                        item =>
                            item.status === "recovered"
                    ).length,

                    submittedClaims:
                        claimsResponse.data.claims.length,

                    receivedClaims:
                        receivedResponse.data.claims.length
                });

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to load account statistics"
                );

            } finally {

                setLoading(false);
            }
        };

        fetchStats();

    }, []);

    const initials = user?.name

        ?.trim()

        .split(/\s+/)

        .slice(0, 2)

        .map(word => word[0])

        .join("")

        .toUpperCase();

    const statCards = [

        {
            label: "Total reports",
            value: stats.totalReports,
            icon: Package,
            path: "/my-items"
        },

        {
            label: "Lost reports",
            value: stats.lostReports,
            icon: Search,
            path: "/my-items"
        },

        {
            label: "Found reports",
            value: stats.foundReports,
            icon: Package,
            path: "/my-items"
        },

        {
            label: "Recovered reports",
            value: stats.recoveredReports,
            icon: CheckCircle,
            path: "/my-items"
        },

        {
            label: "Submitted claims",
            value: stats.submittedClaims,
            icon: FileText,
            path: "/my-claims"
        },

        {
            label: "Received claims",
            value: stats.receivedClaims,
            icon: ShieldCheck,
            path: "/received-claims"
        }
    ];

    return (

        <main className="container">

            <div className="page-heading">

                <h1>My profile</h1>

                <p>
                    View your account information
                    and activity.
                </p>

            </div>

            <section className="profile-card">

                <div className="profile-header">

                    <div className="profile-avatar">

                        {initials || <UserRound size={35} />}

                    </div>

                    <div>

                        <h2>{user?.name}</h2>

                        <p>CampusFind member</p>

                        <span
                            className="profile-role"
                        >

                            {user?.role || "student"}

                        </span>

                    </div>

                </div>

                <div className="profile-information">

                    <div className="profile-info-row">

                        <UserRound size={22} />

                        <div>

                            <small>Full name</small>

                            <p>{user?.name}</p>

                        </div>

                    </div>

                    <div className="profile-info-row">

                        <Mail size={22} />

                        <div>

                            <small>Email address</small>

                            <p>{user?.email}</p>

                        </div>

                    </div>

                    <div className="profile-info-row">

                        <GraduationCap size={22} />

                        <div>

                            <small>Student ID</small>

                            <p>{user?.studentId}</p>

                        </div>

                    </div>

                </div>

            </section>

            <section className="info-section">

                <h2>Account activity</h2>

                {error && (

                    <div className="error-message">

                        {error}

                    </div>

                )}

                {loading ? (

                    <div className="loading">

                        Loading account activity...

                    </div>

                ) : !error && (

                    <div className="stats-grid">

                        {statCards.map(stat => {

                            const Icon = stat.icon;

                            return (

                                <Link
                                    key={stat.label}
                                    to={stat.path}
                                    className="stat-card profile-stat"
                                >

                                    <div className="stat-icon">

                                        <Icon size={24} />

                                    </div>

                                    <p>{stat.label}</p>

                                    <h2>{stat.value}</h2>

                                </Link>
                            );
                        })}

                    </div>

                )}

            </section>

        </main>
    );
};

export default Profile;