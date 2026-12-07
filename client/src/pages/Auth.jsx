import React, { useState } from "react";
import { FaRobot } from "react-icons/fa6";
import { motion } from "motion/react";
import { FcGoogle } from "react-icons/fc";
import { auth, provider } from "../utils/firebase";
import { signInWithPopup } from "firebase/auth";
import { serverUrl } from "../utils/api.js";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice.js";

const Auth = ({ isModel = false }) => {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleGoogleAuth = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const response = await signInWithPopup(auth, provider);
            const firebaseUser = response.user;

            const result = await axios.post(
                `${serverUrl}/api/auth/google`,
                {
                    name: firebaseUser.displayName,
                    email: firebaseUser.email,
                },
                {
                    withCredentials: true,
                }
            );

            console.log("Google login response:", result.data);

            const user = result.data.user ?? result.data;

            if (!user?._id) {
                throw new Error("Backend did not return valid user data.");
            }

            dispatch(setUserData(user));
        } catch (error) {
            console.error(
                "Google login error:",
                error.response?.data || error.message
            );

            setErrorMessage(
                error.response?.data?.message ||
                error.message ||
                "Google login failed."
            );
        } finally {
            setLoading(false);
        }
    };
    return (
        <div
            className={`w-full ${isModel
                    ? "py-4"
                    : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20"
                }`}
        >
            <motion.div
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.05 }}
                className={`w-full ${isModel
                        ? "max-w-md p-8 rounded-3xl"
                        : "max-w-lg p-12 rounded-lg"
                    } bg-white shadow-2xl border border-gray-200`}
            >
                <div className="flex items-center justify-center gap-5 mb-6">
                    <div className="bg-black text-white p-2 rounded-lg">
                        <FaRobot size={18} />
                    </div>
                    <h2 className="font-semibold text-xl">InterviewIQ.AI</h2>
                </div>

                <h1 className="text-2xl md:text-3xl font-semibold text-center leading-snug mb-4">
                    Continue With{" "}
                    <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full inline-flex items-center gap-2">
                        <FaRobot size={16} />
                        AI Smart Interview
                    </span>
                </h1>

                <p className="text-gray-500 text-center text-sm md:text-base leading-relaxed mb-8">
                    Sign in to start AI-powered mock interviews, track your progress,
                    and unlock detailed performance insights.
                </p>

                {errorMessage && (
                    <p className="text-red-600 text-sm text-center mb-4">
                        {errorMessage}
                    </p>
                )}

                <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGoogleAuth}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-3 py-3 bg-black text-white rounded-full shadow-md disabled:opacity-60"
                >
                    <FcGoogle size={20} />
                    {loading ? "Signing in..." : "Continue with Google"}
                </motion.button>
            </motion.div>
        </div>
    );
};

export default Auth;