import React from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react"
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

const Step3Report = ({ report }) => {
  if (!report) {
    return (<div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500 text-lg">Loading Report</p>

    </div>)
  }
  const navigate = useNavigate()

  const {
  finalScore = 0,
  confidence = 0,
  communication = 0,
  correctness = 0,
  questionWiseScore: questionWisescore = [],
} = report;

  const questionWiseScore = questionWisescore.map((item, index) => ({
  name: `Q${index + 1}`,
  question: item.question || "Question not available",
  score: Number(item.score) || 0,
  feedback: item.feedback || "",
}));
  const skills = [
    { label: "Confidence", value: confidence },
    { label: "Communication", value: communication },
    { label: "Correctness", value: correctness }
  ];

  let performanceText = "";
  let shortTagline = "";

  if (finalScore >= 8) {
    performanceText = "Ready for job opportunities.";
    shortTagline = "Excellent clarity and structured resposnse.";
  } else if (finalScore >= 5) {
    performanceText = "Needs minor improvement before interviews.";
    shortTagline = "Good Foundation, refine articulation.";
  } else {
    performanceText = "Significant improvement required.";
    shortTagline = "Work on clarity and confidence.";
  }

  const score = finalScore;
  const percentage = (score / 10) * 100;

  const downloadPDF = () => {
    const doc = new jsPDF("p", "mm", "a4");

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth-margin * 2;

    let currenttY = 25;

    // ============ Title ============

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(34, 197, 94);
    doc.text("AI Interview Performance Report", pageWidth/2, currenttY, {align:"center",});

    currenttY += 5;

    // underline
    doc.setDrawColor(34, 197, 94);
    doc.line(margin, currenttY + 2, pageWidth-margin, currenttY + 2);

    currenttY += 15;

    // ========== FINAL SCORE BOX ==========

    doc.setFillColor(240, 253, 244);
    doc.line(margin, currenttY, contentWidth, 20, 4, 4, "F")

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0)
    doc.text(
      `Final Score: ${finalScore}/10`,
      pageWidth/2,
      currenttY + 12,
      {align: "center"}
    );

    currenttY += 30;

    // ==========  SKILLS BOX ==========
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(margin, currenttY, contentWidth, 30, 4, 4, "F");

    doc.setFontSize(12);

    doc.text(`Confident: ${confidence}`, margin + 10, currenttY + 10);
    doc.text(`Communication: ${communication}`, margin + 10, currenttY + 18);
    doc.text(`Correctness: ${correctness}`, margin + 10, currenttY + 26);

    currenttY += 45;

    // ===========  ADVICE ===========

    let advice = "";

    if(finalScore >= 8){
      advice = "Excellent performance. Maintain confident and structure. Continue refining clarity and supporting answers with strong real-world examples";
    } else if(finalScore >= 5){
      advice = "Good Foundation shown. Improve clarity and structure. Practice delivering concise, confident answers with stronger supporting examples";
    }else{
      advice = "Significate improvement required. Focus on structured thinking clarity, and confident delivery. Practice answering aloud regularly.";
    }

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(220);
    doc.roundedRect(margin, currenttY, contentWidth, 35, 4, 4);

    doc.setFont("helvetica", "bold");
    doc.text("Professional Advice", margin + 10, currenttY + 10);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    const splitAdvice = doc.splitTextToSize(advice, contentWidth - 20);
    doc.text(splitAdvice, margin + 10, currenttY + 20);

    currenttY += 50;

    // =========== Question Table ==========

    autoTable(doc, {
      startY: currenttY,
      margin: {left: margin, right:margin },
      head: [["#", "Question", "Score", "Feedback"]],
      body: questionWiseScore.map((q,i) => [
        `${i+1}`,
        q.question,
        `${q.score}/10`,
        q.feedback,
      ]),
      styles: {
        fontSize: 9,
        cellPadding: 5,
        valign: "top",
      },
      headStyles: {
        fillColor: [34, 197, 94],
        textColor: 255,
        halign: "center"
      },
      columnStyles: {
        0: {cellWidth: 10, halign: "center"},
        1: {cellWidth: 55},
        2: {cellWidth: 20, halign: "center"},
        3: {cellWidth: "auto"}
      },
      alternateRowStyles: {
        fillColor: [249, 250, 251],
      },
    });

    doc.save("AI_Interview_Report.pdf")

  }
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-green-50 px-8 sm:px-6 lg:px-10 py-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="mb-10 w-full flex items-start gap-4 flex-wrap">
          <button onClick={() => navigate("/history")}
            className="mt-1 p-3 rounded-full bg-white shadow hover:shadow-md transition"
          >
            <FaArrowLeft className='text-gray-600' />
          </button>
          <div>
            <h1 className='text-3xl font-bold flex-nowrap text-gray-800'>Interview Analytics Dashboard</h1>
            <p className='text-gray-500 mt-2'>
              AI-powered performance insights
            </p>
          </div>

        </div>
      </div>
      <button
        onClick={downloadPDF}
        className="bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl shadow-md transition-all duration-300 font-smibold text-sm sm:text-base"
      >
        Download PDF
      </button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 text-center"
        >
          <h2 className="text-gray-500 mb-4 sm:mb-6 text-sm sm:text-base">
            Overall Performance
          </h2>
          <div className="w-20 h-20 sm:w-25 sm:w-25 mx-auto">
            <CircularProgressbar
              value={percentage}
              text={`${score}/10`}
              styles={buildStyles({
                textSize: "18px",
                pathColor: "#10b981",
                textColor: "#ef4444",
                trailColor: "#e5e7eb",
              })}
            />

          </div>
          <p className="text-gray-400 mt-3 text-xs sm:text-sm">Out of 10</p>
          <div className="mt-4">
            <p className="font-semibold text-gray-800 text-sm sm:text-base">
              {performanceText}
            </p>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">{shortTagline}</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8"
        >
          <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
            Skill Evaluation
          </h3>
          <div className="space-y-5">
  {skills.map((s) => (
    <div key={s.label}>
      <div className="flex justify-between mb-2 text-sm sm:text-base">
        <span>{s.label}</span>
        <span className="font-semibold text-green-600">
          {s.value}
        </span>
      </div>

      <div className="bg-gray-200 h-2 sm:h-3 rounded-full">
        <div
          className="bg-green-500 h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.min(100, Math.max(0, Number(s.value) * 10))}%`,
          }}
        />
      </div>
    </div>
  ))}
</div>
        </motion.div>
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
          initial = {{ opacity: 0 }}
          animate = {{ opacity: 1 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-4 sm:mb-6">
              Performance
            </h3>
            
<div className="h-64 sm:h-72 w-full">
  <ResponsiveContainer width="100%" height="100%">
    <AreaChart
      data={questionWiseScore}
      margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
    >
      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

      <XAxis
        dataKey="name"
        tick={{ fill: "#6b7280", fontSize: 12 }}
        axisLine={{ stroke: "#d1d5db" }}
        tickLine={false}
      />

      <YAxis
        domain={[0, 10]}
        ticks={[0, 2, 4, 6, 8, 10]}
        tick={{ fill: "#6b7280", fontSize: 12 }}
        axisLine={false}
        tickLine={false}
      />

      <Tooltip
        formatter={(value) => [`${value}/10`, "Score"]}
        labelFormatter={(label) => `Question ${label.replace("Q", "")}`}
        contentStyle={{
          backgroundColor: "#ffffff",
          border: "1px solid #d1d5db",
          borderRadius: "10px",
        }}
      />

      <Area
        type="monotone"
        dataKey="score"
        stroke="#22c55e"
        fill="#bbf7d0"
        strokeWidth={3}
        activeDot={{ r: 6 }}
        dot={{ r: 4, fill: "#22c55e" }}
        connectNulls
      />
    </AreaChart>
  </ResponsiveContainer>
</div>

          </motion.div>
          <motion.div
           initial = {{ opacity: 0 }}
           animate = {{ opacity: 1 }}
           className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              Question Breakdown
            </h3>
            <div className="space-y-6">
              {questionWiseScore.map((q,i) =>(
                <div key={i} className="bg-gray-50 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4">
                    <div>
                      <p className="text-xs text-gray-400">
                        Question {i + 1}
                      </p>
                      <p className="font-semibold text-gray-800 text-sm sm:text-base leading-relaxed">
                        {q.question || "Question not available"}
                      </p>
                    </div>
                    <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full font-bold text-xs sm:text-sm w-fit">
                      {q.score ?? 0}/10

                    </div>
                  </div>
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <p className="text-xs text-green-600 font-semibold mb-1">
                      AI Feedback
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {q.feedback && q.feedback.trim() !== ""
                      ? q.feedback
                      : " No Feedback available for this question."
                      }
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
};

export default Step3Report;
