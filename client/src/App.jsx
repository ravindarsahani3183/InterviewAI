import React, { useEffect } from 'react'
import './App.css'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Auth from './pages/Auth'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice.js'
import { serverUrl } from './utils/api.js'
import InterviewPage from './pages/InterviewPage.jsx'
import InterviewHistory from './pages/InterviewHistory.jsx'
import Pricing from './pages/Pricing.jsx'
import InterviewReport from './pages/InterviewReport.jsx'
import CreditSystem from './pages/CreditSystem.jsx'

function App() {
  const dispatch = useDispatch()
  useEffect(() => {
    const getUser = async () => {
      try{
        const result = await axios.get(serverUrl + "/api/user/current-user", { withCredentials: true })
        console.log(result.data)
        dispatch(setUserData(result.data.user));
      }catch(error){
        console.log("Status:", error.response?.status);
  console.log("Backend response:", error.response?.data);
  dispatch(setUserData(null));
      }

    }
    getUser()
  }, [dispatch])
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/interview" element={<InterviewPage />} />
      <Route path="/history" element={<InterviewHistory />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/credit" element={<CreditSystem />} />
      <Route path="/report/:id" element={<InterviewReport />} />
    </Routes>
  )
}

export default App
