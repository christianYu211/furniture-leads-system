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
  sourceUrl?: string
}

function App() {
  const [view, setView] = useState<'leads' | 'dashboard'>('leads')
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSourcingOpen, setIsSourcingOpen] = useState(false)
  const [isSimulating, setIsSimulating] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [newlyAddedId, setNewlyAddedId] = useState<string | null>(null)

  // Sourcing Workspace states
  const [rawText, setRawText] = useState('')
  const [sourceUrlInput, setSourceUrlInput] = useState('')
  const [parsedLeads, setParsedLeads] = useState<any[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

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

  const handleAnalyze = async () => {
    if (!rawText.trim()) return
    setIsAnalyzing(true)
    try {
      const response = await axios.post('http://localhost:3001/api/leads/parse', { text: rawText })
      setParsedLeads(response.data)
    } catch (err: any) {
      console.error('Analysis error:', err)
      setError('Analysis failed.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSaveBulk = async () => {
    if (parsedLeads.length === 0) return
    setIsSaving(true)
    try {
      await axios.post('http://localhost:3001/api/leads/bulk', {
        leads: parsedLeads,
        sourceUrl: sourceUrlInput
      })
      await fetchLeads(true)
      setIsSourcingOpen(false)
      setRawText('')
      setSourceUrlInput('')
      setParsedLeads([])
      setSuccessMsg(`Successfully saved ${parsedLeads.length} leads!`)
      setTimeout(() => setSuccessMsg(null), 3000)
    } catch (err: any) {
      console.error('Save bulk error:', err)
      setError('Failed to save leads.')
    } finally {
      setIsSaving(false)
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
        
        <nav className="view-toggle">
          <button 
            className={`toggle-btn ${view === 'leads' ? 'active' : ''}`}
            onClick={() => setView('leads')}
          >
            Leads
          </button>
          <button 
            className={`toggle-btn ${view === 'dashboard' ? 'active' : ''}`}
            onClick={() => setView('dashboard')}
          >
            Dashboard
          </button>
        </nav>

        <div className="header-actions">
          <button 
            className="smart-sourcing-btn"
            onClick={() => setIsSourcingOpen(true)}
          >
            Smart Sourcing
          </button>
          <button 
            className="simulate-btn"
            onClick={() => setIsModalOpen(true)}
          >
            Simulate Capture
          </button>
        </div>
      </header>

      {error && <div className="error-msg">Error: {error}</div>}
      
      {view === 'leads' ? (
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
                  {lead.sourceUrl && (
                    <a 
                      href={lead.sourceUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="source-link"
                    >
                      Open in Platform
                    </a>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="no-leads">No leads found</div>
          )}
        </div>
      ) : (
        <Dashboard />
      )}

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

      {isSourcingOpen && (
        <div className="modal-overlay">
          <div className="sourcing-workspace">
            <div className="workspace-header">
              <h2>Smart Sourcing Workspace</h2>
              <button className="close-workspace" onClick={() => setIsSourcingOpen(false)}>×</button>
            </div>
            
            <div className="workspace-body">
              <div className="input-section">
                <label>Raw Text Input (Paste comments, chat logs, etc.)</label>
                <textarea 
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste text here..."
                  rows={10}
                />
                
                <label>Source URL (Optional)</label>
                <input 
                  type="text"
                  value={sourceUrlInput}
                  onChange={(e) => setSourceUrlInput(e.target.value)}
                  placeholder="https://xiaohongshu.com/..."
                />

                <button 
                  className="analyze-btn" 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !rawText.trim()}
                >
                  {isAnalyzing ? 'Analyzing...' : 'Analyze'}
                </button>
              </div>

              {parsedLeads.length > 0 && (
                <div className="preview-section">
                  <h3>Found {parsedLeads.length} Potential Leads</h3>
                  <div className="parsed-leads-list">
                    {parsedLeads.map((lead, idx) => (
                      <div key={idx} className="parsed-lead-item">
                        <div className="parsed-lead-main">
                          <span className="parsed-nickname">{lead.nickname}</span>
                          <span className="parsed-score">{lead.intentScore}</span>
                        </div>
                        <div className="parsed-tags">
                          {lead.tags.map((tag: string, i: number) => (
                            <span key={i} className="mini-tag">{tag}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button 
                    className="save-bulk-btn" 
                    onClick={handleSaveBulk}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Confirm and Save All'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/leads/stats')
        setStats(response.data)
      } catch (err) {
        console.error('Error fetching stats:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (loading) return <div className="loading">Loading dashboard...</div>
  if (!stats) return <div className="error-msg">Failed to load stats</div>

  const topStyles = Object.entries(stats.styleCounts)
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 5)

  const platforms = Object.entries(stats.platformCounts)

  return (
    <div className="dashboard-container">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Leads</div>
          <div className="stat-value">{stats.totalLeads}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg. Intent Score</div>
          <div className="stat-value">{stats.averageIntentScore}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">High Intent Rate</div>
          <div className="stat-value">
            {Math.round((stats.statusCounts['INTERESTED'] || 0) / stats.totalLeads * 100) || 0}%
          </div>
        </div>
      </div>

      <div className="charts-container">
        <div className="chart-box style-popularity">
          <h3>Style Popularity</h3>
          <div className="bar-chart">
            {topStyles.map(([style, count]: any) => (
              <div key={style} className="bar-item">
                <div className="bar-label">{style}</div>
                <div className="bar-wrapper">
                  <div 
                    className="bar-fill" 
                    style={{ width: `${(count / stats.totalLeads) * 100}%` }}
                  ></div>
                </div>
                <div className="bar-count">{count}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-box platform-dist">
          <h3>Platform Distribution</h3>
          <div className="platform-list">
            {platforms.map(([platform, count]: any) => (
              <div key={platform} className="platform-item">
                <div className="platform-header">
                  <span>{platform}</span>
                  <span>{Math.round((count / stats.totalLeads) * 100)}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${(count / stats.totalLeads) * 100}%`,
                      backgroundColor: platform === '小红书' ? '#ff2442' : '#fe2c55'
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
