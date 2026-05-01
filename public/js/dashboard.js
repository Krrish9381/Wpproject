// Dashboard JS

async function loadStats() {
  try {
    const data = await apiFetch('/api/stats');
    document.getElementById('stat-total').textContent       = data.totalCandidates ?? 0;
    document.getElementById('stat-shortlisted').textContent = data.shortlisted      ?? 0;
    document.getElementById('stat-results').textContent     = data.resultsUploaded  ?? 0;
    document.getElementById('stat-selected').textContent    = data.selected         ?? 0;
    document.getElementById('stat-offers').textContent      = data.offerSent        ?? 0;

    const total = data.totalCandidates || 1;
    const shortPct  = Math.round((data.shortlisted / total) * 100);
    const resPct    = Math.round((data.resultsUploaded / total) * 100);
    const selPct    = Math.round((data.selected / total) * 100);
    const offerPct  = data.selected ? Math.round((data.offerSent / data.selected) * 100) : 0;

    setBar('bar-shortlist', 'pct-shortlist', shortPct);
    setBar('bar-results',   'pct-results',   resPct);
    setBar('bar-selected',  'pct-selected',  selPct);
    setBar('bar-offer',     'pct-offer',     offerPct);
  } catch (e) {
    showToast('Could not load stats – is the server running?', 'error');
  }
}

function setBar(barId, pctId, pct) {
  document.getElementById(barId).style.width = pct + '%';
  document.getElementById(pctId).textContent = pct + '%';
}

async function loadRecent() {
  try {
    const data = await apiFetch('/api/candidates?');
    const tbody = document.getElementById('recent-tbody');
    const candidates = data.data?.slice(0, 8) ?? [];
    if (!candidates.length) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">👥</div><p>No candidates yet. <a href="/candidates" style="color:var(--gold)">Add one →</a></p></div></td></tr>`;
      return;
    }
    tbody.innerHTML = candidates.map(c => `
      <tr>
        <td class="td-name">${c.name}</td>
        <td class="td-roll">${c.rollNo}</td>
        <td>${c.department}</td>
        <td>${c.applyingFor || '–'}</td>
        <td><span style="color:var(--gold-light);font-weight:600">${c.cgpa ?? '–'}</span></td>
        <td>${statusBadge(c.status)}</td>
      </tr>`).join('');
  } catch (e) {
    console.error(e);
  }
}

loadStats();
loadRecent();
