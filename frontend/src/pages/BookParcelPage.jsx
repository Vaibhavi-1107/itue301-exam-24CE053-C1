import { useEffect, useState } from "react";
import api, { authHeader } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function BookParcelPage() {
    const { token } = useAuth();

    const [hubs, setHubs] = useState([]);
    const [hubsLoading, setHubsLoading] = useState(true);
    const [hubsError, setHubsError] = useState("");

    const [originHubId, setOriginHubId] = useState("");
    const [destinationCity, setDestinationCity] = useState("");
    const [weightKg, setWeightKg] = useState("");
    const [serviceType, setServiceType] = useState("standard");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const loadHubs = async () => {
            setHubsLoading(true);
            setHubsError("");
            try {
                const response = await api.get("/hubs");
                if (!cancelled) {
                    const list = response.data.data;
                    setHubs(list);
                    const firstOperational = list.find((hub) => hub.isOperational);
                    if (firstOperational) {
                        setOriginHubId(firstOperational._id);
                    }
                }
            } catch {
                if (!cancelled) {
                    setHubsError("Unable to load hubs. Please refresh the page.");
                }
            } finally {
                if (!cancelled) {
                    setHubsLoading(false);
                }
            }
        };

        loadHubs();
        return () => {
            cancelled = true;
        };
    }, []);

    // The estimate is calculated while rendering (not stored in state).
    const numericWeight = Number(weightKg);
    const weightValid = weightKg !== "" && numericWeight > 0;
    let estimate = 50 + 20 * (weightValid ? numericWeight : 0);
    if (serviceType === "express") {
        estimate = estimate * 1.5;
    }
    estimate = Math.round(estimate);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess(null);

        if (!originHubId) {
            setError("Please choose an origin hub.");
            return;
        }
        if (!destinationCity.trim()) {
            setError("Please enter a destination city.");
            return;
        }
        if (!weightValid) {
            setError("Please enter a valid weight in kg.");
            return;
        }

        setSubmitting(true);
        try {
            // NOTE: the server recalculates the charge; we never send it.
            const response = await api.post(
                "/parcels",
                {
                    originHubId,
                    destinationCity: destinationCity.trim(),
                    weightKg: numericWeight,
                    serviceType,
                },
                { headers: authHeader(token) }
            );

            setSuccess(response.data.data);
            setDestinationCity("");
            setWeightKg("");
            setServiceType("standard");
        } catch (err) {
            const text =
                err.response && err.response.data && err.response.data.message
                    ? err.response.data.message
                    : "Unable to book the parcel. Please try again.";
            setError(text);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="page">
            <div className="page-head">
                <div>
                    <h1 className="page-title">Book a Parcel</h1>
                    <p className="page-subtitle">
                        Fill in the details below to create a new shipment.
                    </p>
                </div>
            </div>

            <div className="panel book-layout">
                <form className="form" onSubmit={handleSubmit}>
                    {hubsError && <p className="alert alert-error">{hubsError}</p>}
                    {error && <p className="alert alert-error">{error}</p>}

                    <label className="field">
                        <span>Origin Hub</span>
                        <select
                            value={originHubId}
                            onChange={(event) => setOriginHubId(event.target.value)}
                            disabled={hubsLoading || hubs.length === 0}
                        >
                            {hubsLoading && <option value="">Loading hubs...</option>}
                            {!hubsLoading && hubs.length === 0 && (
                                <option value="">No hubs available</option>
                            )}
                            {hubs.map((hub) => (
                                <option
                                    key={hub._id}
                                    value={hub._id}
                                    disabled={!hub.isOperational}
                                >
                                    {hub.name} — {hub.city}
                                    {hub.isOperational ? "" : " (not operational)"}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="field">
                        <span>Destination City</span>
                        <input
                            type="text"
                            value={destinationCity}
                            placeholder="e.g. Mumbai"
                            onChange={(event) => setDestinationCity(event.target.value)}
                        />
                    </label>

                    <div className="field-row">
                        <label className="field">
                            <span>Weight (kg)</span>
                            <input
                                type="number"
                                min="0.1"
                                max="30"
                                step="0.1"
                                value={weightKg}
                                placeholder="e.g. 2"
                                onChange={(event) => setWeightKg(event.target.value)}
                            />
                        </label>

                        <label className="field">
                            <span>Service Type</span>
                            <select
                                value={serviceType}
                                onChange={(event) => setServiceType(event.target.value)}
                            >
                                <option value="standard">Standard</option>
                                <option value="express">Express</option>
                            </select>
                        </label>
                    </div>

                    <div className="estimate-box">
                        <span>Estimated Charge</span>
                        <strong>{weightValid ? `₹${estimate}` : "—"}</strong>
                    </div>
                    <p className="hint">
                        Standard: 50 + 20 × weight &nbsp;•&nbsp; Express: ×1.5
                    </p>

                    <button
                        type="submit"
                        className="btn btn-primary btn-block"
                        disabled={submitting || hubsLoading}
                    >
                        {submitting ? "Booking..." : "Book Parcel"}
                    </button>
                </form>

                <aside className="book-aside">
                    {success ? (
                        <div className="success-card">
                            <h2>Parcel Booked!</h2>
                            <p>Your parcel has been registered successfully.</p>
                            <div className="tracking-result">
                                <span>Tracking ID</span>
                                <strong>{success.trackingId}</strong>
                            </div>
                            <p className="success-line">
                                Charge: ₹{success.charge}
                            </p>
                            {success.destinationCity && (
                                <p className="success-line">
                                    Destination: {success.destinationCity}
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="aside-note">
                            <h2>How it works</h2>
                            <ol>
                                <li>Pick the hub your parcel leaves from.</li>
                                <li>Enter the destination and weight.</li>
                                <li>Choose standard or express delivery.</li>
                                <li>We generate a unique tracking ID.</li>
                            </ol>
                        </div>
                    )}
                </aside>
            </div>
        </section>
    );
}
