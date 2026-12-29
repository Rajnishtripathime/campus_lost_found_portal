
import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {

    const { user, loading, authError } = useAuth();

    if (loading) {

        return (
            <div className="loading">
                Loading...
            </div>
        );
    }

    if (authError) {

        return (
            <div className="loading">
                <p>{authError}</p>

                <button
                    className="btn"
                    onClick={() => window.location.reload()}
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!user) {

        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;
