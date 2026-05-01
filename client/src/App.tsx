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
  notes?: string
  sourceUrl?: string
  rawContent?: string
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
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)

  const updateLead = (updatedLead: Lead) => {
    setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l))
    setSelectedLead(updatedLead)
  }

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

  const getPlatformIcon = (url?: string, platform?: string) => {
    const p = platform?.toLowerCase() || ""
    const u = url?.toLowerCase() || ""
    
    if (p.includes("xiaohongshu") || p.includes("小红书") || u.includes("xiaohongshu.com") || u.includes("xhslink.com")) {
      return <span className="platform-icon xhs-icon">R</span>
    }
    if (p.includes("douyin") || p.includes("抖音") || u.includes("douyin.com")) {
      return <span className="platform-icon douyin-icon">d</span>
    }
    return <span className="platform-icon generic-icon">#</span>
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
                className={`lead-card ${newlyAddedId === lead.id ? 'new-lead' : ''} ${selectedLead?.id === lead.id ? 'selected-card' : ''}`}
                onClick={() => setSelectedLead(lead)}
              >
                <div className="lead-header">
                  <div className="platform-info">
                    {getPlatformIcon(lead.sourceUrl, lead.platform)}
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
                      onClick={(e) => e.stopPropagation()}
                    >
                      Open Link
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

      {selectedLead && (
        <LeadDetailSidebar 
          lead={selectedLead} 
          onClose={() => setSelectedLead(null)} 
          onUpdate={updateLead}
        />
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

function LeadDetailSidebar({ lead, onClose, onUpdate }: { lead: Lead, onClose: () => void, onUpdate: (lead: Lead) => void }) {
  const [newNote, setNewNote] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)

  const keywords = ["沙发", "价格", "多少钱", "门店", "看实物", "发货", "餐边柜", "中古风", "想买", "链接"]
  const foundKeywords = keywords.filter(k => lead.rawContent?.includes(k))

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true)
    try {
      const response = await axios.patch(`http://localhost:3001/api/leads/${lead.id}`, { status: newStatus })
      onUpdate(response.data)
    } catch (err) {
      console.error('Error updating status:', err)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleAddNote = async () => {
    if (!newNote.trim()) return
    setIsUpdating(true)
    try {
      const response = await axios.patch(`http://localhost:3001/api/leads/${lead.id}`, { newNote })
      onUpdate(response.data)
      setNewNote('')
    } catch (err) {
      console.error('Error adding note:', err)
    } finally {
      setIsUpdating(false)
    }
  }

  const parseNotes = (notesJson?: string) => {
    try {
      return JSON.parse(notesJson || '[]') as { text: string, createdAt: string }[]
    } catch (e) {
      return []
    }
  }

  const notes = parseNotes(lead.notes)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="sidebar-overlay" onClick={onClose}>
      <div className="sidebar-content" onClick={(e) => e.stopPropagation()}>
        <button className="sidebar-close" onClick={onClose}>×</button>
        
        <div className="sidebar-header">
          <h2>Lead Details</h2>
          <div className="sidebar-lead-profile">
            <div className="profile-avatar">
              {lead.nickname.charAt(0)}
            </div>
            <div className="profile-info">
              <h3>{lead.nickname}</h3>
              <div className="platform-tag">
                <span className="platform-dot" style={{ backgroundColor: lead.platform === '小红书' ? '#ff2442' : '#fe2c55' }}></span>
                {lead.platform}
              </div>
            </div>
          </div>
        </div>

        <div className="sidebar-scrollable">
          <div className="sidebar-section">
            <h4 className="section-title">Status Management</h4>
            <select 
              className="status-select" 
              value={lead.status} 
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={isUpdating}
            >
              <option value="NEW">NEW</option>
              <option value="CONTACTED">CONTACTED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="CONVERTED">CONVERTED</option>
              <option value="LOST">LOST</option>
            </select>
          </div>

          <div className="sidebar-section">
            <h4 className="section-title">Conversation Evidence</h4>
            <div className="evidence-bubble">
              <p>{lead.rawContent || "No original content available."}</p>
            </div>
          </div>

          <div className="sidebar-section">
            <h4 className="section-title">AI Insights</h4>
            <div className="insights-card">
              <div className="insight-row">
                <span className="insight-label">Intent Score</span>
                <span className="insight-value score-high">{lead.intentScore} / 100</span>
              </div>
              <div className="insight-explanation">
                {lead.intentScore > 80 
                  ? "Highly likely to convert. Expressed direct interest in purchasing or visiting."
                  : "Moderate interest. Asking clarifying questions about products."}
              </div>
              {foundKeywords.length > 0 && (
                <div className="detected-keywords">
                  <p className="mini-label">Detected Keywords</p>
                  <div className="keyword-chips">
                    {foundKeywords.map(k => (
                      <span key={k} className="keyword-chip">{k}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="sidebar-section">
            <h4 className="section-title">Internal Notes</h4>
            <div className="notes-input-group">
              <textarea 
                className="note-textarea"
                placeholder="Add a follow-up note..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                disabled={isUpdating}
              />
              <button 
                className="add-note-btn"
                onClick={handleAddNote}
                disabled={isUpdating || !newNote.trim()}
              >
                Add Note
              </button>
            </div>

            <div className="notes-timeline">
              {notes.length > 0 ? (
                notes.slice().reverse().map((note, idx) => (
                  <div key={idx} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <p className="note-text">{note.text}</p>
                      <span className="note-date">{formatDate(note.createdAt)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-notes">No notes yet.</p>
              )}
            </div>
          </div>

          <div className="sidebar-section">
            <h4 className="section-title">Source</h4>
            {lead.sourceUrl ? (
              <a href={lead.sourceUrl} target="_blank" rel="noopener noreferrer" className="sidebar-source-link">
                View Original Post on {lead.platform}
                <span className="external-icon">↗</span>
              </a>
            ) : (
              <p className="no-source">No source URL provided.</p>
            )}
          </div>
        </div>
      </div>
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
