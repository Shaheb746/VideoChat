import React from 'react'
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom'
import { NotificationProvider } from './contexts/NotificationContext'
import LandingPage from './components/LandingPage'
import Authentication from './components/Authentication'
import { AuthProvider } from './contexts/AuthContext'
import VideoMeet from './components/VideoMeet'
import Home from './components/Home'
import PageNotFound from './components/PageNotFound'
import Docs from './components/Docs'

function App() {
  return (
    <>
      <Router>
        <NotificationProvider>
        <AuthProvider>
        <Routes>

          <Route path="/" element={<LandingPage />} />
          <Route path='/auth' element={<Authentication />} />
          <Route path='/room/:url' element={<VideoMeet/>}/>
          <Route path='/home' element={<Home/>} />
          <Route path='/docs' element={<Docs/>} />

          {/* FALLBACK ROUTE */}
          <Route path='*' element={ <PageNotFound/> }/>
          
        </Routes>
        </AuthProvider>
        </NotificationProvider>
      </Router>
    </>
  )
}

export default App


