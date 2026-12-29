import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Bell,
    ScanSearch,
    ShieldCheck,
    CheckCircle,
    XCircle,
    PackageCheck,
    CheckCheck,
    RefreshCw
} from "lucide-react";

import api from "../api/axios";

const notificationTypes = {

    match_found: {
        title: "Potential match found",
        icon: ScanSearch,
        path: "/matches"
    },

    claim_received: {
        title: "Ownership claim received",
        icon: ShieldCheck,
        path: "/received-claims"
    },

    claim_approved: {
        title: "Claim approved",
        icon: CheckCircle,
        path: "/my-claims"
    },

    claim_rejected: {
        title: "Claim rejected",
        icon: XCircle,
        path: "/my-claims"
    },

    item_recovered: {
        title: "Item recovered",
        icon: PackageCheck,
        path: "/received-claims"
    }
};

const Notifications = () => {

    const navigate = useNavigate();

    const [notifications, setNotifications] =
        useState([]);

    const [unreadCount, setUnreadCount] =
        useState(0);

    const [filter, setFilter] =
        useState("all");

    const [loading, setLoading] =
        useState(true);

    const [busy, setBusy] =
        useState(false);

    const [error, setError] =
        useState("");

    // Fetch notifications
    const loadNotifications = async () => {

        const response = await api.get(
            "/notifications"
        );

        setNotifications(
            response.data.notifications
        );

        setUnreadCount(
            response.data.unreadCount
        );
    };

    useEffect(() => {

        const fetchData = async () => {

            try {

                await loadNotifications();

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to load notifications"
                );

            } finally {

                setLoading(false);
            }
        };

        fetchData();

    }, []);

    // Refresh notifications manually
    const refreshNotifications = async () => {

        if (busy) return;

        setBusy(true);
        setError("");

        try {

            await loadNotifications();

            window.dispatchEvent(
                new Event("notificationsUpdated")
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to refresh notifications"
            );

        } finally {

            setBusy(false);
        }
    };

    // Mark one notification as read
    const markAsRead = async (notification) => {

        if (notification.isRead) return;

        await api.patch(
            `/notifications/${notification._id}/read`
        );

        setNotifications(prev =>
            prev.map(item =>

                item._id === notification._id

                    ? { ...item, isRead: true }

                    : item
            )
        );

        setUnreadCount(prev =>
            Math.max(0, prev - 1)
        );

        window.dispatchEvent(
            new Event("notificationsUpdated")
        );
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {

        if (busy) return;

        setBusy(true);
        setError("");

        try {

            await api.patch(
                "/notifications/read-all"
            );

            await loadNotifications();

            window.dispatchEvent(
                new Event("notificationsUpdated")
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to mark notifications as read"
            );

        } finally {

            setBusy(false);
        }
    };

    // Open relevant page
    const openNotification = async (
        notification
    ) => {

        if (busy) return;

        setBusy(true);
        setError("");

        try {

            await markAsRead(notification);

            const config =
                notificationTypes[notification.type];

            if (config) {

                navigate(config.path);
            }

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to open notification"
            );

        } finally {

            setBusy(false);
        }
    };

    // Mark individual notification
    const handleMarkAsRead = async (
        notification
    ) => {

        if (busy) return;

        setBusy(true);
        setError("");

        try {

            await markAsRead(notification);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to mark notification as read"
            );

        } finally {

            setBusy(false);
        }
    };

    // Filter notifications
    const filteredNotifications =
        notifications.filter(notification => {

            if (filter === "unread") {

                return !notification.isRead;
            }

            return true;
        });

    return (

        <main className="container">

            <div className="page-heading heading-row">

                <div>

                    <h1>Notifications</h1>

                    <p>
                        {unreadCount} unread notifications
                    </p>

                </div>

                <div className="notification-actions">

                    <button
                        className="btn-secondary"
                        onClick={refreshNotifications}
                        disabled={busy || loading}
                    >

                        <RefreshCw size={18} />

                        Refresh

                    </button>

                    <button
                        className="btn"
                        onClick={markAllAsRead}
                        disabled={
                            busy ||
                            loading ||
                            unreadCount === 0
                        }
                    >

                        <CheckCheck size={18} />

                        Mark all as read

                    </button>

                </div>

            </div>

            <div className="filter-tabs">

                <button
                    className={
                        filter === "all"
                            ? "filter-tab active"
                            : "filter-tab"
                    }
                    onClick={() => setFilter("all")}
                >

                    All notifications

                </button>

                <button
                    className={
                        filter === "unread"
                            ? "filter-tab active"
                            : "filter-tab"
                    }
                    onClick={() => setFilter("unread")}
                >

                    Unread ({unreadCount})

                </button>

            </div>

            {error && (

                <div className="error-message">
                    {error}
                </div>

            )}

            {loading ? (

                <div className="loading">

                    Loading notifications...

                </div>

            ) : filteredNotifications.length === 0 ? (

                <div className="empty-state">

                    <Bell size={50} />

                    <h3>No notifications found</h3>

                    <p>

                        Updates about matches and
                        ownership claims will appear here.

                    </p>

                </div>

            ) : (

                <div className="notifications-list">

                    {filteredNotifications.map(
                        notification => {

                            const config =
                                notificationTypes[
                                    notification.type
                                ] || {
                                    title: "Notification",
                                    icon: Bell
                                };

                            const Icon = config.icon;

                            return (

                                <article
                                    key={notification._id}
                                    className={
                                        `notification-card ${
                                            notification.isRead
                                                ? ""
                                                : "unread"
                                        }`
                                    }
                                >

                                    <div
                                        className="notification-icon"
                                    >

                                        <Icon size={24} />

                                    </div>

                                    <div
                                        className="notification-content"
                                    >

                                        <h3>
                                            {config.title}
                                        </h3>

                                        <p>
                                            {notification.message}
                                        </p>

                                        <small>

                                            {new Date(
                                                notification.createdAt
                                            ).toLocaleString("en-IN")}

                                        </small>

                                        <div
                                            className="notification-links"
                                        >

                                            {config.path && (

                                                <button
                                                    className="text-button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        openNotification(
                                                            notification
                                                        )
                                                    }
                                                >

                                                    View details

                                                </button>

                                            )}

                                            {!notification.isRead && (

                                                <button
                                                    className="text-button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        handleMarkAsRead(
                                                            notification
                                                        )
                                                    }
                                                >

                                                    Mark as read

                                                </button>

                                            )}

                                        </div>

                                    </div>

                                    {!notification.isRead && (

                                        <span
                                            className="unread-dot"
                                            aria-label="Unread"
                                        />

                                    )}

                                </article>
                            );
                        }
                    )}

                </div>
            )}

        </main>
    );
};

export default Notifications;