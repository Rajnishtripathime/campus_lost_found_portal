
import { useState, useEffect } from "react";

import {
    Link,
    useSearchParams
} from "react-router-dom";

import {
    ImagePlus,
    ScanSearch,
    X,
    CheckCircle
} from "lucide-react";

import api from "../api/axios";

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

const ReportItem = () => {

    const [searchParams] = useSearchParams();

    const [formData, setFormData] = useState({

        title: "",
        description: "",
        category: "",

        type:
            searchParams.get("type") === "found"
                ? "found"
                : "lost",

        location: "",
        date: ""
    });

    const [image, setImage] = useState(null);

    const [preview, setPreview] = useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [result, setResult] = useState(null);


    // Generate image preview
    useEffect(() => {

        if (!image) {
            setPreview("");
            return;
        }

        const imageUrl = URL.createObjectURL(image);

        setPreview(imageUrl);

        return () => {
            URL.revokeObjectURL(imageUrl);
        };

    }, [image]);


    // Handle form inputs
    const handleChange = (e) => {

        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };


    // Handle image selection
    const handleImageChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            setError(
                "Only JPEG, PNG and WEBP images are allowed"
            );

            e.target.value = "";

            return;
        }

        if (file.size > 5 * 1024 * 1024) {

            setError("Image must not exceed 5 MB");

            e.target.value = "";

            return;
        }

        setImage(file);

        setError("");
    };


    // Submit report
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading) return;

        setError("");

        if (!image && !formData.description.trim()) {

            setError(
                "Please provide an image or description"
            );

            return;
        }

        setLoading(true);

        try {

            const data = new FormData();

            Object.entries(formData).forEach(
                ([key, value]) => {
                    data.append(key, value);
                }
            );

            if (image) {

                data.append("image", image);
            }

            const response = await api.post(
                "/items",
                data
            );

            setResult(response.data);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to submit item. Check your reports before retrying."
            );

        } finally {

            setLoading(false);
        }
    };


    // Display result after successful submission
    if (result) {

        return (

            <main className="container">

                <div className="report-result">

                    <CheckCircle
                        size={60}
                        className="success-icon"
                    />

                    <h1>Item reported successfully!</h1>

                    <p>{result.item.title}</p>

                    <div className="result-details">

                        <p>
                            Image embedding:{" "}
                            {result.embeddings?.imageGenerated
                                ? "Generated"
                                : "Not provided"}
                        </p>

                        <p>
                            Text embedding:{" "}
                            {result.embeddings?.textGenerated
                                ? "Generated"
                                : "Not provided"}
                        </p>

                        <p>
                            Matching status:{" "}
                            {result.matching?.status}
                        </p>

                        {result.matching?.status ===
                            "completed" && (

                            <h2>
                                {result.matching.matchCount}
                                {" "}potential matches
                            </h2>
                        )}

                        {result.matching?.status ===
                            "failed" && (

                            <p className="error-message">
                                Your report was saved,
                                but automatic matching failed.
                                You can retry matching later.
                            </p>
                        )}

                    </div>

                    <div className="action-row">

                        <Link
                            to="/my-items"
                            className="btn"
                        >
                            View my items
                        </Link>

                        <Link
                            to={`/items/${result.item._id}`}
                            className="btn-secondary"
                        >
                            View report
                        </Link>

                    </div>

                </div>

            </main>
        );
    }


    return (

        <main className="container">

            <div className="page-heading">

                <h1>Report an item</h1>

                <p>
                    Provide an image, description or both
                    to discover potential AI matches.
                </p>

            </div>

            <form
                className="report-form"
                onSubmit={handleSubmit}
            >

                {error && (

                    <div className="error-message">
                        {error}
                    </div>
                )}

                <fieldset disabled={loading}>

                    <div className="type-selector">

                        {["lost", "found"].map(type => (

                            <button
                                key={type}
                                type="button"
                                className={
                                    formData.type === type
                                        ? `type-option active ${type}`
                                        : "type-option"
                                }
                                onClick={() =>
                                    setFormData(prev => ({
                                        ...prev,
                                        type
                                    }))
                                }
                            >

                                {type === "lost"
                                    ? "I lost an item"
                                    : "I found an item"}

                            </button>
                        ))}

                    </div>

                    <div className="form-group">

                        <label htmlFor="title">
                            Item title *
                        </label>

                        <input
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g. Black backpack"
                            maxLength={100}
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="description">
                            Item description
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            rows={5}
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the colour, shape, brand and appearance of the item..."
                            maxLength={1000}
                        />

                        <small className="muted">
                            {formData.description.length}
                            /1000 characters
                        </small>

                    </div>

                    <div className="form-group">

                        <label>Item photograph</label>

                        {preview ? (

                            <div className="image-preview">

                                <img
                                    src={preview}
                                    alt="Selected item"
                                />

                                <button
                                    type="button"
                                    className="remove-image"
                                    onClick={() => setImage(null)}
                                    aria-label="Remove image"
                                >
                                    <X size={20} />
                                </button>

                            </div>

                        ) : (

                            <label className="upload-area">

                                <ImagePlus size={38} />

                                <strong>
                                    Click to upload photograph
                                </strong>

                                <small>
                                    JPEG, PNG or WEBP.
                                    Maximum 5 MB.
                                </small>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageChange}
                                />

                            </label>
                        )}

                    </div>

                    <div className="form-grid">

                        <div className="form-group">

                            <label htmlFor="category">
                                Category *
                            </label>

                            <select
                                id="category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            >

                                <option value="">
                                    Select category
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

                        <div className="form-group">

                            <label htmlFor="date">
                                Lost or found date *
                            </label>

                            <input
                                id="date"
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                required
                            />

                        </div>

                    </div>

                    <div className="form-group">

                        <label htmlFor="location">
                            Location *
                        </label>

                        <input
                            id="location"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            placeholder="e.g. College library"
                            maxLength={200}
                            required
                        />

                    </div>

                    <div className="ai-info">

                        <ScanSearch size={24} />

                        <p>
                            Our AI generates vector embeddings
                            and searches for potential matches
                            automatically after submission.
                        </p>

                    </div>

                    <button
                        type="submit"
                        className="btn btn-full"
                        disabled={loading}
                    >

                        <ScanSearch size={20} />

                        {loading
                            ? "Processing your report..."
                            : "Submit and find AI matches"}

                    </button>

                </fieldset>

                {loading && (

                    <div
                        className="processing-message"
                        role="status"
                    >

                        <div className="spinner" />

                        <p>
                            Generating embeddings, saving your
                            report and searching for matches.
                        </p>

                        <small>
                            This may take some time.
                            Please do not refresh the page.
                        </small>

                    </div>
                )}

            </form>

        </main>
    );
};

export default ReportItem;
