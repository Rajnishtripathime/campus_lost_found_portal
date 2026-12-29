import { useEffect, useState } from "react";

import {
    Link,
    NavLink,
    useNavigate
} from "react-router-dom";

import {
    ScanSearch,
    House,
    Search,
    PlusCircle,
    Package,
    FileText,
    ShieldCheck,
    LogOut,
    UserRound,
    Bell
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api from "../api/axios";

const Navbar = () => {

    const { user, logout } = useAuth();

    const navigate = useNavigate();

    const [unreadCount, setUnreadCount] =
        useState(0);

    useEffect(() => {

        if (!user?._id) return;

        let active = true;

        let requestRunning = false;

        const controller = new AbortController();

        const fetchUnreadCount = async () => {

            if (requestRunning || !active) return;

            requestRunning = true;

            try {

                const response = await api.get(
                    "/notifications",
                    {
                        signal: controller.signal
                    }
                );

                if (active) {

                    setUnreadCount(
                        response.data.unreadCount
                    );
                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    console.error(
                        "Unable to fetch notifications:",
                        error.message
                    );
                }

            } finally {

                requestRunning = false;
            }
        };

        // Fetch when navbar loads
        fetchUnreadCount();

        // Check for new notifications
        const interval = setInterval(
            fetchUnreadCount,
            30000
        );

        // Update count after reading notifications
        window.addEventListener(
            "notificationsUpdated",
            fetchUnreadCount
        );

        // Cleanup when component unmounts
        return () => {

            active = false;

            controller.abort();

            clearInterval(interval);

            window.removeEventListener(
                "notificationsUpdated",
                fetchUnreadCount
            );
        };

    }, [user?._id]);

    const handleLogout = () => {

        logout();

        navigate("/login", {
            replace: true
        });
    };

    return (

        <nav className="navbar">

            <Link to="/" className="brand">

                <ScanSearch size={28} />

                <span>CampusFind</span>

            </Link>

            <div className="nav-links">

                <NavLink to="/" end>

                    <House size={18} />

                    Dashboard

                </NavLink>

                <NavLink to="/browse">

                    <Search size={18} />

                    Browse

                </NavLink>

                <NavLink to="/report">

                    <PlusCircle size={18} />

                    Report

                </NavLink>

                <NavLink to="/my-items">

                    <Package size={18} />

                    My items

                </NavLink>

                <NavLink to="/matches">

                    <ScanSearch size={18} />

                    AI matches

                </NavLink>

                <NavLink to="/my-claims">

                    <FileText size={18} />

                    My claims

                </NavLink>

                <NavLink to="/received-claims">

                    <ShieldCheck size={18} />

                    Received claims

                </NavLink>

            </div>

            <div className="nav-user">

                <NavLink
                    to="/notifications"
                    className="notification-bell"
                    aria-label={
                        `Notifications, ${unreadCount} unread`
                    }
                >

                    <Bell size={24} />

                    {unreadCount > 0 && (

                        <span className="notification-count">

                            {unreadCount > 99
                                ? "99+"
                                : unreadCount}

                        </span>

                    )}

                </NavLink>

                <NavLink
                    to="/profile"
                    className="profile-link"
                >

                    <UserRound size={20} />

                    <span>{user?.name}</span>

                </NavLink>

                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >

                    <LogOut size={18} />

                    Logout

                </button>

            </div>

        </nav>
    );
};

export default Navbar;