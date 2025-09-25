import Dashboard from '@/components/Dashboard'
import Sidebar from '@/components/sidebar/Sidebar'
import React from 'react'

const page = () => {
  return (
    <div className="flex gap-10 relative">
      <Sidebar />
      <Dashboard />
    </div>
  )
}

export default page