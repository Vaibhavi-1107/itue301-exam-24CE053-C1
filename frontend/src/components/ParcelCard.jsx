// Colours used for the status badge. "out-for-delivery" needs the quoted key.
const STATUS_COLORS = {
    booked: "#2563eb",
    "in-transit": "#ea580c",
    "out-for-delivery": "#7c3aed",
    delivered: "#16a34a",
    cancelled: "#6b7280",
};

function formatStatus(status) {
    if (status === "out-for-delivery") return "Out for Delivery";
    if (status === "in-transit") return "In Transit";
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function ParcelCard({
    trackingId,
    destinationCity,
    weightKg,
    serviceType,
    status,
    charge,
    originCity,
    createdAt,
    onCancel,
}) {
    const isExpress = serviceType === "express";
    const canCancel = status === "booked";

    return (
        <article className="parcel-card">
            <div className="parcel-card-top">
                <div>
                    <p className="parcel-label">Tracking ID</p>
                    <h3 className="tracking-id">{trackingId}</h3>
                </div>
                <span
                    className="status-badge"
                    style={{ backgroundColor: STATUS_COLORS[status] || "#6b7280" }}
                >
                    {formatStatus(status)}
                </span>
            </div>

            <div className="parcel-grid">
                <div>
                    <p className="parcel-label">Destination</p>
                    <p className="parcel-value">{destinationCity}</p>
                </div>
                <div>
                    <p className="parcel-label">Weight</p>
                    <p className="parcel-value">{weightKg} kg</p>
                </div>
                <div>
                    <p className="parcel-label">Service</p>
                    <p className="parcel-value">
                        {isExpress ? (
                            <span className="tag-express">EXPRESS</span>
                        ) : (
                            "Standard"
                        )}
                    </p>
                </div>
                <div>
                    <p className="parcel-label">Charge</p>
                    <p className="parcel-value">₹{charge}</p>
                </div>
            </div>

            {(originCity || createdAt) && (
                <div className="parcel-meta">
                    {originCity && <span>From: {originCity}</span>}
                    {createdAt && (
                        <span>
                            Booked: {new Date(createdAt).toLocaleString()}
                        </span>
                    )}
                </div>
            )}

            {canCancel && (
                <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => onCancel(trackingId)}
                >
                    Cancel Parcel
                </button>
            )}
        </article>
    );
}
