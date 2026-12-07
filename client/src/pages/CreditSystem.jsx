
import React from "react";
import { FaArrowLeft, FaCheckCircle, FaGift } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

const CreditSystem = () => {
  const navigate = useNavigate();

  const features = [
    "100 Free AI Interview Credits",
    "Credits Refresh Every 48 Hours",
    "AI Interview Practice",
    "Basic Performance Report",
    "Voice Interview Access",
    "Interview History",
    "AI Feedback",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-100 py-16 px-6">

      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => navigate("/")}
          className="mb-10 p-3 rounded-full bg-white shadow hover:shadow-md transition"
        >
          <FaArrowLeft className="text-gray-600" />
        </button>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800">
            Free AI Interview Practice
          </h1>

          <p className="text-gray-500 mt-3 text-lg">
            Practice interviews and improve your skills without paying.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto bg-white rounded-3xl p-8 shadow-xl border border-emerald-200"
        >
          <div className="text-center">

            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaGift className="text-emerald-600 text-3xl" />
            </div>

            <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-4 py-2 rounded-full">
              FREE PLAN
            </span>

            <h2 className="text-2xl font-bold text-gray-800 mt-5">
              InterviewIQ Free
            </h2>

            <div className="mt-5">
              <h3 className="text-5xl font-bold text-emerald-600">
                ₹0
              </h3>

              <p className="text-gray-500 mt-2">
                100 AI Credits Every 2 Days
              </p>
            </div>

            <div className="mt-8 space-y-4 text-left">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3"
                >
                  <FaCheckCircle className="text-emerald-500 shrink-0" />

                  <span className="text-gray-700 text-sm">
                    {feature}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate("/")}
              className="w-full mt-9 py-3 rounded-xl font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
            >
              Continue Practicing
            </button>

            <p className="text-xs text-gray-400 mt-4">
              No payment required. Enjoy free interview practice!
            </p>

          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default CreditSystem;
