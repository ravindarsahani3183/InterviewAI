import React from "react";
import { useSelector } from "react-redux";
import {motion} from "motion/react"
import { FaRobot, FaUserAstronaut } from "react-icons/fa6";
import { BsCoin } from "react-icons/bs";
import { useState } from "react";
import {useNavigate} from 'react-router-dom'
import { HiOutlineLogout } from "react-icons/hi";
import { serverUrl } from '../utils/api.js';
import axios from "axios";
import { useDispatch } from 'react-redux'
import { setUserData } from '../redux/userSlice.js';
import AuthModel from "./AuthModel.jsx";
const Navbar = () => {
 const userData = useSelector((state) => state.user.userData);
 const [showCreditPopup, setShowCreditPopup] = useState(false)
 const [showUserPopup, setShowUserPopup] = useState(false)
 const navigate = useNavigate()
 const dispatch = useDispatch()
 const [showAuth, setShowAuth] = useState(false)
 const handleLogout = async () =>{
  try{
    await axios.post(serverUrl + "/api/auth/logout", {}, { withCredentials: true });
    dispatch(setUserData(null))
    setShowCreditPopup(false)
    setShowUserPopup(false)
    navigate("/")
  }catch(error){
    console.log(error)
  }
 }
  console.log("Navbar userData:", userData);
  return (
    <nav className="bg-[f3f3f3] flex justify-center px-4 pt-6">
      <motion.div
      initial = {{opacity:0, y:-40}}
      animate = {{opacity:1, y:0}}
      transition={{duration: 0.3}}
      className="w-full max-w-6xl bg-white rounded-full shadow-sm border border-gray-200 px-8 py-4 flex justify-between item-center relative">

        {/* Logo */}
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="bg-black text-white p-2 rounded-lg">
            <FaRobot size={18} />
          </div>

          <h1 className="font-semibold hidden md:block">
            InterviewIQ.AI
          </h1>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-6 relative">
          <div className="relative">
            <button onClick={()=>{
              if(!userData){
                setShowAuth(true)
                return
              }
              setShowCreditPopup(!showCreditPopup)
              setShowUserPopup(false)
            }} className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full text-md hover:bg-gray-200 transition">
                <BsCoin size={20}/>
                {/* {userData.name} */}
                {userData?.credit || 0}
            </button>
            { showCreditPopup && (
              <div className="absolute right-[-50] mt-3 w-64 bg-white shadow-xl border border-gray-200 rounded p-5 z-50">
                <p className="text-sm text-gray-600 mb-4">Need More Credits to Interview</p>
                <button onClick={()=>navigate("/credit")} className="w-full bg-black text-white py-2 rounded-lg text-sm">Credits</button>
              </div>
            )}
          </div>
          <div className="relative">
            <button onClick={
              ()=>{
                if(!userData){
                setShowAuth(true)
                return
              }
                setShowUserPopup(!showUserPopup)
              setShowCreditPopup(false)
            }} className="w-9 h-9 bg-black text-white rounded-full flex items-center justify-center font-semibold">
                {userData ? userData?.name.slice(0,1).toUpperCase() : <FaUserAstronaut/>}
            </button>
            {showUserPopup &&(<div className="absolute right-0 mt-3 bg-white shadow-xl border border-gray-200 rounded-xl p-4 z-50">
              <p className="text-md text-blue-500 font-medium mb-1">{userData?.name}</p>
              <button onClick={()=> navigate("/history")} className="w-full text-left text-sm py-2 hover:text-black text-gray-200">Interview History</button>
              <button onClick={handleLogout} className="w-full text-left text-sm py-2 flex items-center gap-2 text-red-500">
                <HiOutlineLogout size={18}/> Logout
              </button>
            </div>)}
          </div>
        </div>

      </motion.div>
      {showAuth && <AuthModel onClose={()=>setShowAuth(false)}/>}
    </nav>
  );
};

export default Navbar;