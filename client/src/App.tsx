import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

type LeadStatus = 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CONVERTED' | 'LOST'

interface Lead {
  id: string
  platform: string
  nickname: string
  intentScore: number
  tags: string
  status: string
  createdAt: string
}

function App() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSimulating, setIsSimulating] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [newlyAddedId, setNewlyAddedId] = useState<string | null>(null)

  const fetchLeads = async (highlightNew = false) => {
    try {
      const response = await axios.get<Lead[]>('http://localhost:3001/api/leads')
      const newLeads = response.data
      
      if (highlightNew && leads.length > 0) {
        const oldIds = new Set(leads.map(l => l.id))
        const added = newLeads.find(l => !oldIds.has(l.id))
        if (added) {
          setNewlyAddedId(added.id)
          setTimeout(() => setNewlyAddedId(null), 3000)
        }
      }

      setLeads(newLeads)
      setLoading(false)
    } catch (err: any) {
      console.error('Error fetching leads:', err)
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch leads'
      setError(errorMessage)
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeads()
  }, [])

  const handleSimulate = async (templateText: string) => {
    setIsSimulating(true)
    
    // Artificial delay for "AI Analysis" feel
    await new Promise(resolve => setTimeout(resolve, 1500))

    try {
      await axios.post('http://localhost:3001/api/leads/simulate', { 
        text: templateText, 
        platform: 'Xiaohongshu' 
      })
      
      await fetchLeads(true)
      setIsModalOpen(false)
      setSuccessMsg('Simulation successful! New lead captured.')
      setTimeout(() => setSuccessMsg(null), 3000)
    } catch (err: any) {
      console.error('Simulation error:', err)
      setError('Simulation failed. Please try again.')
    } finally {
      setIsSimulating(false)
    }
  }

  const templates = [
    "泛咨询: 这个沙发叫什么?",
    "价格敏感: 中古风餐边柜多少钱?",
    "深度意向: 周末想去上海门店看实物",
    "杂讯: 还没发货吗?"
  ]

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'NEW': return 'status-new'
      case 'CONTACTED': return 'status-contacted'
      case 'INTERESTED': return 'status-interested'
      default: return 'status-interested'
    }
  }

  const getPlatformColor = (platform: string) => {
    return platform === '小红书' ? '#ff2442' : '#fe2c55' // Red for XHS, TikTok Red for Douyin
  }

  const getIntentColor = (score: number) => {
    if (score >= 90) return 'rgba(107, 78, 113, 0.9)' // Darkest
    if (score >= 80) return 'rgba(107, 78, 113, 0.7)'
    if (score >= 60) return 'rgba(107, 78, 113, 0.5)'
    return 'rgba(107, 78, 113, 0.3)' // Lightest
  }

  const formatTags = (tagsJson: string) => {
    try {
      return JSON.parse(tagsJson) as string[]
    } catch (e) {
      return []
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="app-container">
      {successMsg && <div className="success-toast">{successMsg}</div>}

      <header className="header">
        <h1>Furniture Leads Management</h1>
        <p className="subtitle">High-intent social media leads for custom furniture</p>
        <button 
          className="simulate-btn"
          onClick={() => setIsModalOpen(true)}
        >
          Simulate Capture
        </button>
      </header>

      {error && <div className="error-msg">Error: {error}</div>}
      
      <div className="lead-grid">
        {leads.length > 0 ? (
          leads.map((lead) => (
            <div 
              key={lead.id} 
              className={`lead-card ${newlyAddedId === lead.id ? 'new-lead' : ''}`}
            >
              <div className="lead-header">
                <div className="platform-info">
                  <span 
                    className="platform-dot" 
                    style={{ backgroundColor: getPlatformColor(lead.platform) }}
                  ></span>
                  <span className="platform-name">{lead.platform}</span>
                </div>
                <div 
                  className="intent-badge"
                  style={{ backgroundColor: getIntentColor(lead.intentScore) }}
                >
                  {lead.intentScore}
                </div>
              </div>

              <div className="lead-content">
                <h3 className="nickname">{lead.nickname}</h3>
                
                <div className="tags-container">
                  {formatTags(lead.tags).map((tag, idx) => (
                    <span key={idx} className="tag-pill">{tag}</span>
                  ))}
                </div>

                <div className={`status-pill ${getStatusClass(lead.status)}`}>
                  {lead.status}
                </div>
              </div>
              
              <div className="lead-footer">
                <span className="created-at">{formatDate(lead.createdAt)}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="no-leads">No leads found</div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Simulate Lead Capture</h2>
            <div className="template-grid">
              {templates.map((template, idx) => (
                <button
                  key={idx}
                  className="template-btn"
                  onClick={() => handleSimulate(template)}
                  disabled={isSimulating}
                >
                  {isSimulating ? (
                    <div className="analyzing">
                      <span>AI Analyzing</span>
                      <div className="dot-flashing"></div>
                    </div>
                  ) : template}
                </button>
              ))}
            </div>
            <button 
              className="close-btn"
              onClick={() => setIsModalOpen(false)}
              disabled={isSimulating}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
