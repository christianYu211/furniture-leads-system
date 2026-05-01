import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

type LeadStatus = 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CONVERTED' | 'LOST'

interface Lead {
  id: string
  platform: string
  nickname: string
  intentScore: number
  status: LeadStatus
}

function App() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await axios.get<Lead[]>('http://localhost:3001/api/leads')
        setLeads(response.data)
        setLoading(false)
      } catch (err: any) {
        console.error('Error fetching leads:', err)
        const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch leads'
        setError(errorMessage)
        setLoading(false)
      }
    }

    fetchLeads()
  }, [])

  const getStatusClass = (status: LeadStatus) => {
    switch (status) {
      case 'NEW': return 'status-new'
      case 'CONTACTED': return 'status-contacted'
      default: return 'status-interested'
    }
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="app-container">
      <h1>Furniture Leads Management</h1>
      {error && <div className="error-msg">Error: {error}</div>}
      
      <div className="lead-grid">
        {leads.length > 0 ? (
          leads.map((lead) => (
            <div key={lead.id} className="lead-card">
              <div className="lead-header">
                <div>
                  <h3 className="nickname">{lead.nickname}</h3>
                  <span className="platform">{lead.platform}</span>
                </div>
                <span className={`status-badge ${getStatusClass(lead.status)}`}>
                  {lead.status}
                </span>
              </div>
              
              <div className="intent-score">
                <span>Intent: {lead.intentScore}%</span>
                <div className="score-bar">
                  <div 
                    className="score-fill" 
                    style={{ width: `${lead.intentScore}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-leads">No leads found</div>
        )}
      </div>
    </div>
  )
}

export default App
