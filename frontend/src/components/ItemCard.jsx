
import { Link } from "react-router-dom";

import {
    Package,
    MapPin,
    CalendarDays,
    Trash2
} from "lucide-react";


const ItemCard = ({
    item,
    onDelete,
    deleting = false
}) => {

    const formattedDate = new Date(
        item.date
    ).toLocaleDateString("en-IN", {

        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });


    return (

        <article className="item-card">

            <div className="item-image">

                {item.imageUrl ? (

                    <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                    />

                ) : (

                    <div className="no-image">

                        <Package size={48} />

                        <span>Text-only report</span>

                    </div>
                )}

                <span
                    className={`item-type ${item.type}`}
                >
                    {item.type}
                </span>

            </div>

            <div className="item-content">

                <div className="item-meta">

                    <span>{item.category}</span>

                    <span
                        className={`status-badge ${item.status}`}
                    >
                        {item.status}
                    </span>

                </div>

                <h3>{item.title}</h3>

                <p className="item-description">

                    {item.description ||
                        "No description provided"}

                </p>

                <div className="item-detail-row">

                    <MapPin size={16} />

                    {item.location}

                </div>

                <div className="item-detail-row">

                    <CalendarDays size={16} />

                    {formattedDate}

                </div>

                <div className="item-actions">

                    <Link
                        to={`/items/${item._id}`}
                        className="btn"
                    >
                        View details
                    </Link>

                    {onDelete &&
                        item.status === "available" && (

                        <button
                            type="button"
                            className="btn-danger"
                            disabled={deleting}
                            onClick={() =>
                                onDelete(item._id)
                            }
                        >

                            <Trash2 size={17} />

                            {deleting
                                ? "Deleting..."
                                : "Delete"}

                        </button>
                    )}

                </div>

            </div>

        </article>
    );
};

export default ItemCard;
