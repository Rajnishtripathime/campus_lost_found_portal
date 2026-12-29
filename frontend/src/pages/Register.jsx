
import { useState } from "react";

import {
    Link,
    useNavigate,
    Navigate
} from "react-router-dom";

import { ScanSearch } from "lucide-react";

import { useAuth } from "../context/AuthContext";


const Register = () => {

    const { register, user } = useAuth();

    const navigate = useNavigate();

    const [formData, setFormData] = useState({

        name: "",
        email: "",
        studentId: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);


    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        if (
            formData.password !==
            formData.confirmPassword
        ) {

            setError("Passwords do not match");
            return;
        }

        if (formData.password.length < 8) {

            setError(
                "Password must contain at least 8 characters"
            );

            return;
        }

        setLoading(true);

        try {

            await register({

                name: formData.name,

                email: formData.email,

                studentId: formData.studentId,

                password: formData.password
            });

            navigate("/", { replace: true });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Registration failed"
            );

        } finally {

            setLoading(false);
        }
    };


    if (user) {
        return <Navigate to="/" replace />;
    }


    return (

        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-logo">
                    <ScanSearch size={40} />
                </div>

                <h1>Create account</h1>

                <p className="subtitle">
                    Join your campus lost and found community.
                </p>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">

                        <label htmlFor="name">
                            Full name
                        </label>

                        <input
                            id="name"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="email">
                            Email address
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="studentId">
                            Student ID
                        </label>

                        <input
                            id="studentId"
                            type="text"
                            name="studentId"
                            value={formData.studentId}
                            onChange={handleChange}
                            placeholder="Enter your student ID"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            id="password"
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Minimum 8 characters"
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="confirmPassword">
                            Confirm password
                        </label>

                        <input
                            id="confirmPassword"
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />

                    </div>

                    <button
                        type="submit"
                        className="btn btn-full"
                        disabled={loading}
                    >

                        {loading
                            ? "Creating account..."
                            : "Register"}

                    </button>

                </form>

                <p className="auth-footer">

                    Already have an account?{" "}

                    <Link to="/login">
                        Login
                    </Link>

                </p>

            </div>

        </div>
    );
};

export default Register;
