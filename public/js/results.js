// Test / Interview Results JS

let editingResultId = null;

// ── Load Candidates into dropdown ──
async function loadCandidateOptions() {
  const data = await apiFetch('/api/candidates');
  const sel  = document.getElementById('r-candidate');
  sel.innerHTML = '<option value="">-- Select Candidate --</option>';
  (data.data || []).forEach(c => {
    sel.innerHTML += `<option value="${c._id}">${c.name} (${c.rollNo})</option>`;
  });
}

// ── Load & Render Results ──
async function loadResults() {
  const type  = document.getElementById('filter-type').value;
  const round = document.getElementById('filter-round').value;
  const search= document.getElementById('search-result').value.toLowerCase();

  let url = '/api/results?';
  if (type)  url += `type=${encodeURIComponent(type)}&`;
  if (round) url += `round=${round}`;

  const data = await apiFetch(url);
  let results = data.data || [];

  if (search) {
    results = results.filter(r =>
      (r.candidateName || '').toLowerCase().includes(search) ||
      (r.rollNo || '').toLowerCase().includes(search)
    );
  }

  renderResultsTable(results);
  updateResultStats(results);
}

function renderResultsTable(results) {
  const tbody = document.getElementById('results-tbody');
  if (!results.length) {
    tbody.innerHTML = `<tr><td colspan="11"><div class="empty-state"><div class="empty-icon">📋</div><p>No results found. Click <strong>+ Add Result</strong> to upload one.</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = results.map((r, i) => {
    const pct = r.percentage != null ? r.percentage + '%' : '–';
    const pctColor = r.percentage >= 75 ? '#22c55e' : r.percentage >= 50 ? '#f59e0b' : '#ef4444';
    return `
    <tr>
      <td style="color:var(--gray-400)">${i + 1}</td>
      <td class="td-name">${r.candidateName || (r.candidateId?.name ?? '–')}</td>
      <td class="td-roll">${r.rollNo || (r.candidateId?.rollNo ?? '–')}</td>
      <td><span class="badge badge-applied">${r.type}</span></td>
      <td style="text-align:center">Round ${r.round}</td>
      <td>${r.marksObtained ?? '–'} / ${r.totalMarks ?? '–'}</td>
      <td><strong style="color:${pctColor}">${pct}</strong></td>
      <td><span style="color:${gradeColor(r.grade)};font-weight:600">${r.grade}</span></td>
      <td style="color:var(--gray-400);font-size:12px">${r.conductedBy || '–'}</td>
      <td style="color:var(--gray-400);font-size:12px">${formatDate(r.conductedOn)}</td>
      <td>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-secondary btn-sm" onclick="openEditResult('${r._id}')">✏️</button>
          <button class="btn btn-danger btn-sm"    onclick="deleteResult('${r._id}')">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function updateResultStats(results) {
  document.getElementById('rs-total').textContent    = results.length;
  document.getElementById('rs-written').textContent  = results.filter(r => r.type === 'Written Test' || r.type === 'Aptitude Test').length;
  document.getElementById('rs-interview').textContent= results.filter(r => r.type.includes('Interview')).length;
  const withPct = results.filter(r => r.percentage != null);
  const avg = withPct.length ? (withPct.reduce((s, r) => s + r.percentage, 0) / withPct.length).toFixed(1) : '–';
  document.getElementById('rs-avgpct').textContent = avg !== '–' ? avg + '%' : '–';
}

// ── Add Modal ──
document.getElementById('btn-add-result').addEventListener('click', async () => {
  editingResultId = null;
  document.getElementById('result-modal-title').textContent = 'Add Result';
  document.getElementById('form-result').reset();
  document.getElementById('r-id').value = '';
  await loadCandidateOptions();
  openModal('modal-result');
});

async function openEditResult(id) {
  await loadCandidateOptions();
  // find from loaded list
  const all = await apiFetch('/api/results');
  const r   = (all.data || []).find(x => x._id === id);
  if (!r) return;
  editingResultId = id;
  document.getElementById('result-modal-title').textContent = 'Edit Result';
  document.getElementById('r-id').value        = r._id;
  document.getElementById('r-candidate').value = r.candidateId?._id || r.candidateId;
  document.getElementById('r-type').value      = r.type;
  document.getElementById('r-round').value     = r.round;
  document.getElementById('r-marks').value     = r.marksObtained ?? '';
  document.getElementById('r-total').value     = r.totalMarks ?? '';
  document.getElementById('r-grade').value     = r.grade;
  document.getElementById('r-by').value        = r.conductedBy || '';
  document.getElementById('r-date').value      = r.conductedOn ? r.conductedOn.slice(0, 10) : '';
  document.getElementById('r-remarks').value   = r.remarks || '';
  openModal('modal-result');
}

document.getElementById('btn-save-result').addEventListener('click', async () => {
  const candidateId = document.getElementById('r-candidate').value;
  if (!candidateId) { showToast('Please select a candidate', 'error'); return; }

  const body = {
    candidateId,
    type:          document.getElementById('r-type').value,
    round:         parseInt(document.getElementById('r-round').value),
    marksObtained: parseFloat(document.getElementById('r-marks').value) || undefined,
    totalMarks:    parseFloat(document.getElementById('r-total').value) || undefined,
    grade:         document.getElementById('r-grade').value,
    conductedBy:   document.getElementById('r-by').value.trim(),
    conductedOn:   document.getElementById('r-date').value || undefined,
    remarks:       document.getElementById('r-remarks').value.trim(),
  };

  const method = editingResultId ? 'PUT' : 'POST';
  const url    = editingResultId ? `/api/results/${editingResultId}` : '/api/results';
  const res = await apiFetch(url, { method, body: JSON.stringify(body) });

  if (res.success) {
    showToast(editingResultId ? 'Result updated!' : 'Result added!');
    closeModal('modal-result');
    loadResults();
  } else {
    showToast(res.error || 'Save failed', 'error');
  }
});

// ── Delete ──
async function deleteResult(id) {
  if (!confirm('Delete this result record?')) return;
  const res = await apiFetch(`/api/results/${id}`, { method: 'DELETE' });
  if (res.success) { showToast('Result deleted', 'info'); loadResults(); }
  else showToast(res.error, 'error');
}

// ── Filters ──
['filter-type','filter-round'].forEach(id => document.getElementById(id).addEventListener('change', loadResults));
let rTimer;
document.getElementById('search-result').addEventListener('input', () => { clearTimeout(rTimer); rTimer = setTimeout(loadResults, 350); });

loadResults();
