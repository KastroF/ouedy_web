import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Home from '../screens/Home'


export default function HomeRouter() {
  return (
    <Router>
        <Routes>
            <Route path='/' element={<Home />} />
            <Route path='*' element={<Navigate to="/" replace />} />
        </Routes>
    </Router>
  )
}
