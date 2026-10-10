import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from '../components/Layout'
import Dashboard from '../screens/Dashboard'
import Details from '../screens/Details'
import Historic from '../screens/Historic'
import Report from '../screens/Report'


export default function DashRouter() {
  return (
    <Router>
        <Routes>
            <Route element={<Layout />}>
              <Route path='/' element={<Dashboard />} />
              <Route path='/historic' element={<Historic />}>
                <Route path="details/:id" element={<Details />} />
              </Route>
              <Route path='/report' element={<Report />} />
            </Route>
            <Route path='*' element={<Navigate to="/" replace />} />
        </Routes>
    </Router>
  )
}
