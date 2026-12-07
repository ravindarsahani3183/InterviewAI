import React, { useState } from 'react'
import Navbar from '../component/Navbar';
import Footer from '../component/Footer';
import { useSelector } from 'react-redux';
import { HiSparkles } from 'react-icons/hi';
import { motion } from "motion/react"
import AuthModel from '../component/AuthModel';
import { useNavigate } from 'react-router-dom';
import { BsBarChart, BsClock, BsFileEarmarkText, BsMic, BsRobot } from 'react-icons/bs';
import download from "../assets/download.jpg"
import analytics from "../assets/analytics.jpg"
import evaluation from "../assets/evaluation.jpg"
import resume from "../assets/resume.png"
import hrInterview from "../assets/hrInterview.avif"
import technicaInterview from "../assets/technicaInterview.png"
import confidence from "../assets/confidence.avif"
import credits from "../assets/credits.jpg"
const Home = () => {
  const userData = useSelector((state) => state.user.userData);
  const [showAuth, setShowAuth] = useState(false)
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-[f3f3f3] flex flex-col">
      <Navbar />
      <div className='flex-1 px-6 py-20'>
        <div className='max-w-6xl mx-auto'>
          <div className='flex justify-center mb-6'>
            <div className='bg-gray-100 text-gray-600 text-sm px-4 py-2 rounded-full flex items-center gap-2'>
              <HiSparkles size={20} className='bg-green-50 text-green-600' />
              AI Powered Smart InterView Platform
            </div>
          </div>
          <div className='text-center mb-28'>
            <motion.h1
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-6xl font-semibold leading-tight max-w-4xl mx-auto">
              Practice Interview With
              <span className='relative inline-block'>
                <span className='bg-green-100 text-green-500 px-5 py-1'>
                  AI Intelligence
                </span>
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className='text-gray-500 mt-6 max-w-2xl mx-auto text-lg'
            >
              Role-based mock interviews with smart follow ups adaptive difficulty and real-time performance evaluation
            </motion.p>
            <div className='flex flex-wrap justify-center gap-5 mt-10'>
              <motion.button
                onClick={() => {
                  if (!userData) {
                    setShowAuth(true)
                    return
                  }
                  navigate("/interview")
                }}
                whileHover={{ opacity: 0.9, scale: 1.03 }}
                whileTap={{ opacity: 1, scale: 0.98 }}
                className='bg-black text-white px-10 py-3 rounded-full hover:opacity-90 transition shadow-md'
              >
                Start InterView
              </motion.button>

              <motion.button
                onClick={() => {
                  if (!userData) {
                    setShowAuth(true)
                    return
                  }
                  navigate("/history")
                }}
                whileHover={{ opacity: 0.9, scale: 1.03 }}
                whileTap={{ opacity: 1, scale: 0.98 }}
                className='border border-gray-300 px-10 py-3 rounded-full hover:bg-gray-100 transition'
              >
                View History
              </motion.button>
            </div>
            <div className='flex flex-col md:flex-row justify-center items-center gap-5 mb-28'>
              {
                [
                  {
                    icon: <BsRobot size={24} />,
                    step: "STEP 1",
                    title: "Role & Experience Selection",
                    desc: "AI Adjusts difficulty based on Selected job role."
                  },
                  {
                    icon: <BsMic size={24} />,
                    step: "STEP 2",
                    title: "Smart Voice Interview",
                    desc: "Dynamic Follow-up question based on your answers."
                  },
                  {
                    icon: <BsClock size={24} />,
                    step: "STEP 3",
                    title: "Timer Based Simulation",
                    desc: "Real interview pressure with time tracking. "
                  },
                ].map((item, index) =>
                (
                  <motion.div
                    initial={{ opacity: 0, y: 60 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 + index * 0.2 }}
                    whileHover={{ rotate: 0, scale: 1.06 }}
                    key={index} className={`relative bg-white rounded-3xl border-2 border-green-100 hover:border-green-500 p-10 mt-40 w-80 max-w-[90%] shadow-md hover:shadow-2xl transition-all duration-300 ${index === 0 ? "rotate-[-4deg]" : ""}${index === 1 ? "rotate-[3deg] md:-mt-6 shodow-xl" : ""} ${index === 2 ? "rotate-[-3deg]" : ""}`}>
                    <div className='absolute -top-8 left-1/2 -translate-x-1/2 bg-white border-2 border-green-500 text-green-600 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg'>
                      {item.icon}
                    </div>
                    <div className='pt-10 text-center'>
                      <div className='text-xs text-green-600 font-semibold mb-2 tracking-wider'>
                        {item.step}
                      </div>
                      <h3 className='font-semibold mb-3 text-lg'>{item.title}</h3>
                      <p className='text-sm text-gray-500 leading-relaxed'>
                        {item.desc}
                      </p>
                    </div>

                  </motion.div>
                ))
              }
            </div>
            <div className='mb-32'>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className='text-4xl font-semibold text-center mb-16'
              >
                <span className='text-green-600'>Capabilities</span>
              </motion.h2>
              <div className='grid md:grid-cols-2 gap-10'>
                {
                  [
                    {
                      image: evaluation,
                      icon: <BsBarChart size={20} />,
                      title: "AI Answer Evaluation",
                      desc: "Scores Communication, technical accuracy and condidence"
                    },
                    {
                      image: resume,
                      icon: <BsFileEarmarkText size={20} />,
                      title: "Resume Based Interview",
                      desc: "Project-specific questions based on uploaded resume"
                    },
                    {
                      image: download,
                      icon: <BsFileEarmarkText size={20} />,
                      title: "Downloadable PDF Report",
                      desc: "Detailed Strengths weaknesses and and impovement insights"
                    },
                    {
                      image: analytics,
                      icon: <BsBarChart size={20} />,
                      title: "History & Analytics",
                      desc: "Track Progress with performance graphs and topic analysis"
                    }
                  ].map((item, index) => (
                    <motion.div key={index}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      className='bg-white border border-gray-200 rounded-3xl shadow-sm hover:shadow-xl transition-all'
                    >
                      <div className='flex items-center justify-between p-8'>
                        <div className='w-full md:w-1/2 flex justify-center'>
                          <img src={item.image} alt={item.title} className='w-full h-auto object-contain max-h-40 max-w-60' />
                        </div>
                        <div className='w-full md:w-1/2'>
                          <div className='bg-green-50 text-green-600 w-12 h-12 rounded-xl flex items-center justify-center mb-6'>
                            {item.icon}
                          </div>
                          <h3 className='font-semibold mb-3 text-xl'>{item.title}</h3>
                          <p className='text-gray-500 text-sm leading-relaxed'>{item.desc}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))
                }
              </div>
            </div>
            <div className='mb-32'>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className='text-4xl font-semibold text-center mb-16'
              >
                Multiple Interview {""}
                <span className='text-green-600'>Modes</span>
              </motion.h2>
              <div className='grid md:grid-cols-2 gap-10'>
                {
                  [
                    {
                      image: hrInterview,
                      title: "Hr Interview mode",
                      desc: "Behavioral and communication based evaluation"
                    },
                    {
                      image: technicaInterview,
                      title: "Technical Mode",
                      desc: "Deep Technical questioning based on selected role"
                    },
                    {
                      image: confidence,
                      title: "Confidence Detection",
                      desc: "Basic tone and voice analysis insights"
                    },
                    {
                      image: credits,
                      title: "Credits System",
                      desc: "Unlock premium interview sessions"
                    }
                  ].map((mode, index) => (
                    <motion.div key={index}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 + index * 0.1 }}
                      whileHover={{ scale: -0.6 }}
                      className='bg-white border border-gray-200 p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all'
                    >
                      <div className='flex items-center justify-between'>
                        <div className='w-1/2'>
                          <h3 className='font-semibold mb-3 text-xl'>{mode.title}</h3>
                          <p className='text-gray-500 text-sm leading-relaxed'>{mode.desc}</p>
                        </div>
                        <div className='md:w-1/2 flex justify-center'>
                          <img src={mode.image} alt={mode.title} className='w-full h-auto object-contain max-h-40 max-w-60' />
                        </div>
                      </div>
                    </motion.div>
                  ))
                }
              </div>
            </div>
          </div>
        </div>
        <Footer/>
      </div>
      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </div>
  );
};

export default Home;