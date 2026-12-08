import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api, { authHeader } from "../services/api";
import { useAuth } from "../context/AuthContext";

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

function nextStatus(status) {
    const index = FLOW.indexOf(status);
    if (index === -1 || index === FLOW.length - 1) return "";
    return FLOW[index + 1];
}

export default function AgentPanel() {
    const { token, role, logout } = useAuth();
    const navigate = useNavigate();

    const [parcels, setParcels] = useState([]);
    const [hubs, setHubs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionMessage, setActionMessage] = useState("");
    const [selectedStatus, setSelectedStatus] = useState({});

    const loadData = async () => {
        setLoading(true);
        setError("");
        try {
            const [parcelResponse, hubResponse] = await Promise.all([
                api.get("/parcels", { headers: authHeader(token) }),
                api.get("/hubs"),
            ]);

            const parcelList = parcelResponse.data.data;
            setParcels(parcelList);
            setHubs(hubResponse.data.data);

            const initial = {};
            parcelList.forEach((parcel) => {
                initial[parcel._id] = nextStatus(parcel.status);
            });
            setSelectedStatus(initial);
        } catch (err) {
            if (err.response && (err.response.status === 401 || err.response.status === 403)) {
                if (err.response.status === 401) {
                    logout();
                    navigate("/");
                }
                return;
            }
            setError("Unable to load agent data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (role === "agent") {
            loadData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const updateStatus = async (parcelId) => {
        const status = selectedStatus[parcelId];
        setActionMessage("");
        setError("");

        if (!status) {
            setActionMessage("No further status available for this parcel.");
            return;
        }

        try {
            const response = await api.patch(
                `/parcels/${parcelId}/status`,
                { status },
                { headers: authHeader(token) }
            );
            const updated = response.data.data;
            setParcels((previous) =>
                previous.map((parcel) => (parcel._id === parcelId ? updated : parcel))
            );
            setSelectedStatus((previous) => ({
                ...previous,
                [parcelId]: nextStatus(updated.status),
            }));
            setActionMessage(`Updated ${updated.trackingId} to ${updated.status}.`);
        } catch (err) {
            const text =
                err.response && err.response.data && err.response.data.message
                    ? err.response.data.message
                    : "Unable to update parcel status.";
            setError(text);
        }
    };

    const toggleHub = async (hub) => {
        setActionMessage("");
        setError("");
        try {
            const response = await api.patch(
                `/hubs/${hub._id}`,
                { isOperational: !hub.isOperational },
                { headers: authHeader(token) }
            );
            const updated = response.data.data;
            setHubs((previous) =>
                previous.map((item) => (item._id === updated._id ? updated : item))
            );
            setActionMessage(`Hub ${updated.name} is now ${updated.isOperational ? "operational" : "closed"}.`);
        } catch (err) {
            const text =
                err.response && err.response.data && err.response.data.message
                    ? err.response.data.message
                    : "Unable to update hub status.";
            setError(text);
        }
    };

    // Only agents are allowed on this page. Check after all hooks are declared.
    if (role !== "agent") {
        return <Navigate to="/my-parcels" replace />;
    }

    return (
        <section className="page">
            <div className="page-head">
                <div>
                    <h1 className="page-title">Agent Panel</h1>
                    <p className="page-subtitle">
                        Update parcel statuses and manage hub operations.
                    </p>
                </div>
                <button type="button" className="btn btn-outline" onClick={loadData}>
                    Refresh
                </button>
            </div>

            {actionMessage && <p className="alert alert-success">{actionMessage}</p>}
            {error && <p className="alert alert-error">{error}</p>}

            {loading && (
                <div className="state-box">
                    <div className="spinner" />
                    <p>Loading agent data...</p>
                </div>
            )}

            {!loading && (
                <>
                    <div className="panel">
                        <h2 className="panel-title">Hub Operational Status</h2>
                        {hubs.length === 0 && <p className="muted">No hubs found.</p>}
                        <div className="hub-row-list">
                            {hubs.map((hub) => (
                                <div className="hub-row" key={hub._id}>
                                    <div>
                                        <p className="parcel-value">{hub.name}</p>
                                        <p className="muted">
                                            {hub.city} • {hub.pincode}
                                        </p>
                                    </div>
                                    <div className="hub-actions">
                                        <span
                                            className={
                                                hub.isOperational
                                                    ? "tag tag-open"
                                                    : "tag tag-closed"
                                            }
                                        >
                                            {hub.isOperational ? "Operational" : "Closed"}
                                        </span>
                                        <button
                                            type="button"
                                            className="btn btn-outline"
                                            onClick={() => toggleHub(hub)}
                                        >
                                            {hub.isOperational ? "Mark Closed" : "Mark Open"}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="panel">
                        <h2 className="panel-title">Parcel Status Updates</h2>
                        {parcels.length === 0 && (
                            <p className="muted">No parcels to update.</p>
                        )}
                        <div className="hub-row-list">
                            {parcels.map((parcel) => (
                                <div className="hub-row" key={parcel._id}>
                                    <div>
                                        <p className="parcel-value">{parcel.trackingId}</p>
                                        <p className="muted">
                                            {parcel.destinationCity} • {parcel.status}
                                        </p>
                                    </div>
                                    <div className="hub-actions">
                                        <select
                                            value={selectedStatus[parcel._id] || ""}
                                            onChange={(event) =>
                                                setSelectedStatus((previous) => ({
                                                    ...previous,
                                                    [parcel._id]: event.target.value,
                                                }))
                                            }
                                            disabled={
                                                parcel.status === "delivered" ||
                                                parcel.status === "cancelled"
                                            }
                                        >
                                            <option value="">
                                                {parcel.status === "delivered" ||
                                                parcel.status === "cancelled"
                                                    ? "No further status"
                                                    : "Select next status"}
                                            </option>
                                            <option value="in-transit">in-transit</option>
                                            <option value="out-for-delivery">
                                                out-for-delivery
                                            </option>
                                            <option value="delivered">delivered</option>
                                        </select>
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={() => updateStatus(parcel._id)}
                                            disabled={
                                                parcel.status === "delivered" ||
                                                parcel.status === "cancelled"
                                            }
                                        >
                                            Update
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}
