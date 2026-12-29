
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);


export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    const [authError, setAuthError] = useState("");


    // Restore login when page reloads
    useEffect(() => {

        const loadUser = async () => {

            const token = localStorage.getItem("token");

            if (!token) {

                setLoading(false);
                return;
            }

            try {

                const response = await api.get(
                    "/auth/profile"
                );

                setUser(response.data.user);

            } catch (error) {

                if (
                    [401, 403].includes(
                        error.response?.status
                    )
                ) {
                    localStorage.removeItem("token");
                } else {
                    setAuthError(
                        "Unable to connect to the server. Please try again."
                    );
                }

                setUser(null);

            } finally {

                setLoading(false);
            }
        };

        loadUser();

    }, []);


    // Login
    const login = async (email, password) => {

        const response = await api.post(
            "/auth/login",
            { email, password }
        );

        localStorage.setItem(
            "token",
            response.data.token
        );

        setUser(response.data.user);

        setAuthError("");

        return response.data;
    };


    // Register
    const register = async (formData) => {

        const response = await api.post(
            "/auth/register",
            formData
        );

        localStorage.setItem(
            "token",
            response.data.token
        );

        setUser(response.data.user);

        setAuthError("");

        return response.data;
    };


    // Logout
    const logout = () => {

        localStorage.removeItem("token");

        setUser(null);

        setAuthError("");
    };


    return (

        <AuthContext.Provider
            value={{
                user,
                loading,
                authError,
                login,
                register,
                logout
            }}
        >

            {children}

        </AuthContext.Provider>
    );
};


export const useAuth = () => {

    return useContext(AuthContext);
};
