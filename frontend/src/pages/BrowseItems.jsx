
import { useState, useEffect } from "react";

import {
    Search,
    PackageSearch
} from "lucide-react";

import api from "../api/axios";

import ItemCard from "../components/ItemCard";


const categories = [
    "Bags",
    "Electronics",
    "Books",
    "Documents",
    "Accessories",
    "Clothing",
    "Keys",
    "Other"
];


const BrowseItems = () => {

    const [items, setItems] = useState([]);

    const [type, setType] = useState("");

    const [category, setCategory] = useState("");

    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    useEffect(() => {

        const controller = new AbortController();

        const fetchItems = async () => {

            setLoading(true);
            setError("");

            try {

                const params = {};

                if (type) {
                    params.type = type;
                }

                if (category) {
                    params.category = category;
                }

                const response = await api.get(
                    "/items",
                    {
                        params,
                        signal: controller.signal
                    }
                );

                setItems(response.data.items);

            } catch (error) {

                if (!controller.signal.aborted) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch items"
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchItems();

        return () => controller.abort();

    }, [type, category]);


    // Client-side keyword filtering
    const filteredItems = items.filter(item => {

        const keyword = search.trim().toLowerCase();

        const searchableText = [
            item.title,
            item.description,
            item.location,
            item.category
        ].join(" ").toLowerCase();

        return searchableText.includes(keyword);
    });


    return (

        <main className="container">

            <div className="page-heading">

                <h1>Browse items</h1>

                <p>
                    Explore lost and found reports
                    from your college.
                </p>

            </div>

            <div className="filter-bar">

                <div className="search-box">

                    <Search size={20} />

                    <input
                        type="search"
                        placeholder="Search items..."
                        value={search}
                        onChange={e =>
                            setSearch(e.target.value)
                        }
                    />

                </div>

                <select
                    className="filter-select"
                    value={category}
                    onChange={e =>
                        setCategory(e.target.value)
                    }
                >

                    <option value="">
                        All categories
                    </option>

                    {categories.map(category => (

                        <option
                            key={category}
                            value={category}
                        >
                            {category}
                        </option>
                    ))}

                </select>

            </div>

            <div className="filter-tabs">

                {[
                    { label: "All items", value: "" },
                    { label: "Lost", value: "lost" },
                    { label: "Found", value: "found" }
                ].map(tab => (

                    <button
                        key={tab.label}
                        className={
                            type === tab.value
                                ? "filter-tab active"
                                : "filter-tab"
                        }
                        onClick={() => setType(tab.value)}
                    >

                        {tab.label}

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
                    Loading items...
                </div>

            ) : !error && (

                <>

                    <p className="result-count">
                        {filteredItems.length} reports
                    </p>

                    {filteredItems.length === 0 ? (

                        <div className="empty-state">

                            <PackageSearch size={50} />

                            <h3>No items found</h3>

                            <p>
                                Try another keyword
                                or category.
                            </p>

                        </div>

                    ) : (

                        <div className="items-grid">

                            {filteredItems.map(item => (

                                <ItemCard
                                    key={item._id}
                                    item={item}
                                />

                            ))}

                        </div>
                    )}

                </>
            )}

        </main>
    );
};

export default BrowseItems;
