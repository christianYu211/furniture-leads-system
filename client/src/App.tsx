import { useEffect, useState } from 'react'
import axios from 'axios'

interface Lead {
  id: string
  platform: string
  nickname: string
  score: number
  status: string
}

function App() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/leads')
        setLeads(response.data)
        setLoading(false)
      } catch (err) {
        console.error('Error fetching leads:', err)
        setError('Failed to fetch leads')
        setLoading(false)
      }
    }

    fetchLeads()
  }, [])

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div style={{ padding: '20px' }}>
      <h1>Furniture Leads</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
        <thead>
          <tr style={{ backgroundColor: '#f4f4f4' }}>
            <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Platform</th>
            <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Nickname</th>
            <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Score</th>
            <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id}>
              <td style={{ border: '1px solid #ddd', padding: '8px' }}>{lead.platform}</td>
              <td style={{ border: '1px solid #ddd', padding: '8px' }}>{lead.nickname}</td>
              <td style={{ border: '1px solid #ddd', padding: '8px' }}>{lead.score}</td>
              <td style={{ border: '1px solid #ddd', padding: '8px' }}>{lead.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default App
