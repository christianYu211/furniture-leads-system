import axios from 'axios';

const BASE_URL = 'http://localhost:3001/api';

async function verify() {
  console.log('--- Step 1: Create a new lead via Simulation (Sourcing) ---');
  const rawText = '王先生：这套中古风边柜多少钱？想买。';
  
  // 1. Parse text
  console.log('Parsing text...');
  const parseRes = await axios.post(`${BASE_URL}/leads/parse`, { text: rawText });
  const parsedLeads = parseRes.data;
  console.log('Parsed leads:', JSON.stringify(parsedLeads, null, 2));

  if (parsedLeads[0].nickname !== '王先生') {
    throw new Error(`Expected nickname "王先生", but got "${parsedLeads[0].nickname}"`);
  }

  // 2. Save bulk (Simulating the final step of sourcing)
  console.log('Saving lead...');
  await axios.post(`${BASE_URL}/leads/bulk`, { leads: parsedLeads });
  
  // 3. Find the lead
  const leadsRes = await axios.get(`${BASE_URL}/leads`);
  const lead = leadsRes.data.find((l: any) => l.nickname === '王先生');
  
  if (!lead) {
    throw new Error('Lead "王先生" not found after saving.');
  }
  console.log('Lead found:', lead.id);

  console.log('\n--- Step 2: Change status to CONTACTED ---');
  const updateRes1 = await axios.patch(`${BASE_URL}/leads/${lead.id}`, { status: 'CONTACTED' });
  console.log('Status updated to:', updateRes1.data.status);

  if (updateRes1.data.status !== 'CONTACTED') {
    throw new Error(`Expected status "CONTACTED", but got "${updateRes1.data.status}"`);
  }

  console.log('\n--- Step 3: Add a note ---');
  const noteText = 'Called the customer, interested in MCM sideboard';
  const updateRes2 = await axios.patch(`${BASE_URL}/leads/${lead.id}`, { newNote: noteText });
  console.log('Note added.');

  console.log('\n--- Step 4: Verify Dashboard Stats (Simulated) ---');
  const statsRes = await axios.get(`${BASE_URL}/leads/stats`);
  console.log('Stats:', JSON.stringify(statsRes.data.statusCounts, null, 2));
  
  if (statsRes.data.statusCounts['CONTACTED'] < 1) {
    throw new Error('Dashboard stats do not reflect CONTACTED status.');
  }

  console.log('\n--- Step 5: Verify Note Persistence ---');
  const finalLeadRes = await axios.get(`${BASE_URL}/leads`);
  const finalLead = finalLeadRes.data.find((l: any) => l.id === lead.id);
  const notes = JSON.parse(finalLead.notes || '[]');
  console.log('Notes in DB:', JSON.stringify(notes, null, 2));

  const noteFound = notes.some((n: any) => n.text === noteText);
  if (!noteFound) {
    throw new Error('Note not found in lead record.');
  }

  console.log('\n✅ VERIFICATION SUCCESSFUL!');
}

verify().catch(err => {
  console.error('\n❌ VERIFICATION FAILED!');
  console.error(err.response?.data || err.message);
  process.exit(1);
});
