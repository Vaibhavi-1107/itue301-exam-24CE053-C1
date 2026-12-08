import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { authHeader } from "../services/api";
import { useAuth } from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";

const FILTERS = [
    "All",
    "booked",
    "in-transit",
    "out-for-delivery",
    "delivered",
    "cancelled",
];

export default function MyParcelsPage() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [parcels, setParcels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("All");
    const [cancelError, setCancelError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadParcels = async () => {
            setLoading(true);
            setError("");
            try {
                const response = await api.get("/parcels/my", {
                    headers: authHeader(token),
                });
                if (!cancelled) {
                    setParcels(response.data.data);
                }
            } catch (err) {
                if (cancelled) return;
                if (err.response && err.response.status === 401) {
                    logout();
                    navigate("/");
                    return;
                }
                setError("Unable to load your parcels. Please try again.");
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadParcels();
        return () => {
            cancelled = true;
        };
    }, [token, logout, navigate]);

    // Filter the already-fetched array. No extra API request is made.
    const visibleParcels =
        filter === "All"
            ? parcels
            : parcels.filter((parcel) => parcel.status === filter);

    const handleCancel = async (trackingId) => {
        setCancelError("");

        // ParcelCard gives us the trackingId, but the API uses the Mongo _id.
        const target = parcels.find((parcel) => parcel.trackingId === trackingId);
        if (!target) return;

        try {
            const response = await api.patch(
                `/parcels/${target._id}/cancel`,
                {},
                { headers: authHeader(token) }
            );
            const updated = response.data.data;

            // Update only the changed parcel in local state (no re-fetch).
            setParcels((previous) =>
                previous.map((parcel) => (parcel._id === target._id ? updated : parcel))
            );
        } catch (err) {
            if (err.response && err.response.status === 401) {
                logout();
                navigate("/");
                return;
            }
            const text =
                err.response && err.response.data && err.response.data.message
                    ? err.response.data.message
                    : "Unable to cancel the parcel. Please try again.";
            setCancelError(text);
        }
    };

    return (
        <section className="page">
            <div className="page-head">
                <div>
                    <h1 className="page-title">My Parcels</h1>
                    <p className="page-subtitle">
                        Track every shipment you have booked with SwiftParcel.
                    </p>
                </div>

                <label className="filter-control">
                    <span>Status</span>
                    <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                        {FILTERS.map((option) => (
                            <option key={option} value={option}>
                                {option === "All" ? "All" : option}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {cancelError && <p className="alert alert-error">{cancelError}</p>}

            {loading && (
                <div className="state-box">
                    <div className="spinner" />
                    <p>Loading your parcels...</p>
                </div>
            )}

            {!loading && error && (
                <div className="state-box state-error">
                    <p>{error}</p>
                </div>
            )}

            {!loading && !error && parcels.length === 0 && (
                <div className="state-box">
                    <h3>No parcels yet</h3>
                    <p>You have not booked any parcels. Book one to get started.</p>
                </div>
            )}

            {!loading && !error && parcels.length > 0 && visibleParcels.length === 0 && (
                <div className="state-box">
                    <h3>No parcels in this status</h3>
                    <p>Try selecting a different status filter.</p>
                </div>
            )}

            {!loading && !error && visibleParcels.length > 0 && (
                <div className="parcel-list">
                    {visibleParcels.map((parcel) => (
                        <ParcelCard
                            key={parcel._id}
                            trackingId={parcel.trackingId}
                            destinationCity={parcel.destinationCity}
                            weightKg={parcel.weightKg}
                            serviceType={parcel.serviceType}
                            status={parcel.status}
                            charge={parcel.charge}
                            originCity={
                                parcel.originHubId && parcel.originHubId.city
                                    ? parcel.originHubId.city
                                    : ""
                            }
                            createdAt={parcel.createdAt}
                            onCancel={handleCancel}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
