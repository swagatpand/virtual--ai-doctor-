import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Customize from './pages/Customize'
import { useContext } from 'react'
import { userDataContext } from './context/UserContext'



function App() {
  const {userData,setUserData}=useContext(userDataContext)
  return (
    <Routes>
        <Route path="/signin" element={!userData?<SignIn />:<Navigate to ={"/"}/>} />

        <Route path="/signup" element={!userData?<SignUp />:<Navigate to ={"/customize"}/>} />
        
        <Route path="/" element={(userData?.assistantImage && userData.assistantName)?<Home/>:<Navigate to={"/"}/>} />

        <Route path="/customize" element={!userData?<Customize />:<Navigate to ={"/signin"}/>} />

        <Route path="/customize2" element={!userData?<Customize />:<Navigate to ={"/signup"}/>} />


    </Routes>
  )
}

export default App
