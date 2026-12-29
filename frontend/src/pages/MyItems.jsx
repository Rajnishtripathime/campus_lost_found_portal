
import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    Plus,
    PackageSearch
} from "lucide-react";

import api from "../api/axios";

import ItemCard from "../components/ItemCard";


const MyItems = () => {

    const [items, setItems] = useState([]);

    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [deletingId, setDeletingId] =
        useState(null);


    useEffect(() => {

        const fetchMyItems = async () => {

            try {

                const response = await api.get(
                    "/items/my-items"
                );

                setItems(response.data.items);

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to load your items"
                );

            } finally {

                setLoading(false);
            }
        };

        fetchMyItems();

    }, []);


    const deleteItem = async (id) => {

        if (deletingId) return;

        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this report?"
        );

        if (!confirmed) return;

        setDeletingId(id);

        setError("");

        try {

            await api.delete(`/items/${id}`);

            setItems(prev =>
                prev.filter(item => item._id !== id)
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to delete item"
            );

        } finally {

            setDeletingId(null);
        }
    };


    const filteredItems = items.filter(item => {

        return !status || item.status === status;
    });


    return (

        <main className="container">

            <div className="page-heading heading-row">

                <div>

                    <h1>My items</h1>

                    <p>
                        Manage and track your submitted reports.
                    </p>

                </div>

                <Link
                    to="/report"
                    className="btn"
                >

                    <Plus size={20} />

                    New report

                </Link>

            </div>

            <div className="filter-tabs">

                {[
                    "",
                    "available",
                    "claimed",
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

                        {value || "All reports"}

                    </button>
                ))}

            </div>

            {error && (

                <div className="error-message">
                    {error}
                </div>
            )}

            {loading ? (

                <div className="loading">
                    Loading your reports...
                </div>

            ) : filteredItems.length === 0 ? (

                <div className="empty-state">

                    <PackageSearch size={50} />

                    <h3>No reports found</h3>

                    <p>
                        Your reports will appear here.
                    </p>

                    <Link
                        to="/report"
                        className="btn"
                    >
                        Report an item
                    </Link>

                </div>

            ) : (

                <div className="items-grid">

                    {filteredItems.map(item => (

                        <ItemCard
                            key={item._id}
                            item={item}
                            onDelete={deleteItem}
                            deleting={
                                deletingId === item._id
                            }
                        />

                    ))}

                </div>
            )}

        </main>
    );
};

export default MyItems;
