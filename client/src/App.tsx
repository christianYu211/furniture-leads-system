import { useEffect, useState } from 'react'
import axios from 'axios'

type LeadStatus = 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CONVERTED' | 'LOST'

interface Lead {
  id: string
  platform: string
  nickname: string
  intentScore: number
  status: LeadStatus
}

const styles = {
  container: {
    padding: '20px',
    fontFamily: 'sans-serif'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    border: '1px solid #ddd'
  },
  th: {
    backgroundColor: '#f4f4f4',
    border: '1px solid #ddd',
    padding: '12px 8px',
    textAlign: 'left' as const
  },
  td: {
    border: '1px solid #ddd',
    padding: '12px 8px'
  },
  error: {
    color: 'red',
    padding: '10px',
    border: '1px solid red',
    borderRadius: '4px',
    marginBottom: '10px'
  }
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

  if (loading) return <div style={styles.container}>Loading...</div>

  return (
    <div style={styles.container}>
      <h1>Furniture Leads Management</h1>
      {error && <div style={styles.error}>Error: {error}</div>}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Platform</th>
            <th style={styles.th}>Nickname</th>
            <th style={styles.th}>Intent Score</th>
            <th style={styles.th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {leads.length > 0 ? (
            leads.map((lead) => (
              <tr key={lead.id}>
                <td style={styles.td}>{lead.platform}</td>
                <td style={styles.td}>{lead.nickname}</td>
                <td style={styles.td}>{lead.intentScore}</td>
                <td style={styles.td}>{lead.status}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} style={{ ...styles.td, textAlign: 'center' }}>No leads found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default App
