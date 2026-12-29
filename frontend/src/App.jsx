import {
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

import ReportItem from "./pages/ReportItem";
import BrowseItems from "./pages/BrowseItems";
import ItemDetails from "./pages/ItemDetails";
import MyItems from "./pages/MyItems";
import Matches from "./pages/Matches";

import MyClaims from "./pages/MyClaims";
import ReceivedClaims from "./pages/ReceivedClaims";

import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import "./styles/items.css";
import "./styles/matches.css";
import "./styles/claims.css";
import "./styles/account.css";

const ProtectedLayout = () => {

    return (

        <ProtectedRoute>

            <Navbar />

            <Outlet />

        </ProtectedRoute>
    );
};

function App() {

    return (

        <Routes>

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />

            <Route element={<ProtectedLayout />}>

                <Route
                    index
                    element={<Dashboard />}
                />

                <Route
                    path="/report"
                    element={<ReportItem />}
                />

                <Route
                    path="/browse"
                    element={<BrowseItems />}
                />

                <Route
                    path="/items/:id"
                    element={<ItemDetails />}
                />

                <Route
                    path="/my-items"
                    element={<MyItems />}
                />

                <Route
                    path="/matches"
                    element={<Matches />}
                />

                <Route
                    path="/my-claims"
                    element={<MyClaims />}
                />

                <Route
                    path="/received-claims"
                    element={<ReceivedClaims />}
                />

                <Route
                    path="/notifications"
                    element={<Notifications />}
                />

                <Route
                    path="/profile"
                    element={<Profile />}
                />

            </Route>

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
};

export default App;