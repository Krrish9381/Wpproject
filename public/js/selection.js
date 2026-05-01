// Final Selection & Offers JS

let editingSelId = null;

// ── Load Candidates into dropdown ──
async function loadCandidateOptions() {
  const data = await apiFetch('/api/candidates');
  const sel  = document.getElementById('sl-candidate');
  sel.innerHTML = '<option value="">-- Select Candidate --</option>';
  (data.data || []).forEach(c => {
    sel.innerHTML += `<option value="${c._id}">${c.name} (${c.rollNo} | ${c.department})</option>`;
  });
}

// ── Load & Render Selections ──
async function loadSelections() {
  const finalStatus = document.getElementById('filter-final').value;
  const offerStatus = document.getElementById('filter-offer').value;
  const search      = document.getElementById('search-sel').value.toLowerCase();

  let url = '/api/selection?';
  if (finalStatus) url += `finalStatus=${encodeURIComponent(finalStatus)}&`;
  if (offerStatus) url += `offerStatus=${encodeURIComponent(offerStatus)}`;

  const data = await apiFetch(url);
  let records = data.data || [];

  if (search) {
    records = records.filter(r =>
      (r.candidateName || '').toLowerCase().includes(search) ||
      (r.rollNo || '').toLowerCase().includes(search)
    );
  }

  renderSelectionTable(records);
  updateSelectionStats(records);
}

function renderSelectionTable(records) {
  const tbody = document.getElementById('selection-tbody');
  if (!records.length) {
    tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state"><div class="empty-icon">🏆</div><p>No selection records yet. Click <strong>+ Add Selection</strong> to begin.</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = records.map(r => `
    <tr>
      <td style="text-align:center;font-weight:700;color:var(--gold)">${r.rank ?? '–'}</td>
      <td class="td-name">${r.candidateName || r.candidateId?.name || '–'}</td>
      <td class="td-roll">${r.rollNo || r.candidateId?.rollNo || '–'}</td>
      <td>${r.department || r.candidateId?.department || '–'}</td>
      <td>${r.applyingFor || r.candidateId?.applyingFor || '–'}</td>
      <td><strong style="color:var(--gold-light)">${r.totalScore ?? '–'}</strong></td>
      <td>${statusBadge(r.finalStatus)}</td>
      <td>${statusBadge(r.offerStatus)}</td>
      <td style="color:var(--gray-400);font-size:12px">${r.decidedBy || '–'}</td>
      <td>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" onclick="openEditSelection('${r._id}')">✏️</button>
          <button class="btn btn-success btn-sm"   onclick="openOfferModal('${r._id}','${r.offerStatus}')">📬</button>
          <button class="btn btn-danger btn-sm"    onclick="deleteSelection('${r._id}')">🗑️</button>
        </div>
      </td>
    </tr>`).join('');
}

function updateSelectionStats(records) {
  document.getElementById('sel-total').textContent   = records.length;
  document.getElementById('sel-selected').textContent= records.filter(r => r.finalStatus === 'Selected').length;
  document.getElementById('sel-rejected').textContent= records.filter(r => r.finalStatus === 'Rejected').length;
  document.getElementById('sel-wait').textContent    = records.filter(r => r.finalStatus === 'Waitlisted').length;
  document.getElementById('sel-offers').textContent  = records.filter(r => r.offerStatus === 'Offer Sent' || r.offerStatus === 'Offer Accepted').length;
}

// ── Add Modal ──
document.getElementById('btn-add-selection').addEventListener('click', async () => {
  editingSelId = null;
  document.getElementById('sel-modal-title').textContent = 'Add Selection Record';
  document.getElementById('form-selection').reset();
  document.getElementById('sl-id').value = '';
  await loadCandidateOptions();
  openModal('modal-selection');
});

async function openEditSelection(id) {
  await loadCandidateOptions();
  const data = await apiFetch(`/api/selection/${id}`);
  const r = data.data;
  if (!r) return;
  editingSelId = id;
  document.getElementById('sel-modal-title').textContent = 'Edit Selection Record';
  document.getElementById('sl-id').value         = r._id;
  document.getElementById('sl-candidate').value  = r.candidateId?._id || r.candidateId;
  document.getElementById('sl-score').value      = r.totalScore ?? '';
  document.getElementById('sl-rank').value       = r.rank ?? '';
  document.getElementById('sl-final').value      = r.finalStatus;
  document.getElementById('sl-offer').value      = r.offerStatus;
  document.getElementById('sl-offerdate').value  = r.offerDate ? r.offerDate.slice(0,10) : '';
  document.getElementById('sl-deadline').value   = r.offerDeadline ? r.offerDeadline.slice(0,10) : '';
  document.getElementById('sl-decidedby').value  = r.decidedBy || '';
  document.getElementById('sl-comments').value   = r.selectionComments || '';
  openModal('modal-selection');
}

document.getElementById('btn-save-selection').addEventListener('click', async () => {
  const candidateId = document.getElementById('sl-candidate').value;
  if (!candidateId) { showToast('Please select a candidate', 'error'); return; }

  const body = {
    candidateId,
    totalScore:        parseFloat(document.getElementById('sl-score').value) || 0,
    rank:              parseInt(document.getElementById('sl-rank').value) || undefined,
    finalStatus:       document.getElementById('sl-final').value,
    offerStatus:       document.getElementById('sl-offer').value,
    offerDate:         document.getElementById('sl-offerdate').value || undefined,
    offerDeadline:     document.getElementById('sl-deadline').value || undefined,
    decidedBy:         document.getElementById('sl-decidedby').value.trim(),
    selectionComments: document.getElementById('sl-comments').value.trim(),
  };

  const method = editingSelId ? 'PUT' : 'POST';
  const url    = editingSelId ? `/api/selection/${editingSelId}` : '/api/selection';
  const res = await apiFetch(url, { method, body: JSON.stringify(body) });

  if (res.success) {
    showToast(editingSelId ? 'Record updated!' : 'Selection record added!');
    closeModal('modal-selection');
    loadSelections();
  } else {
    showToast(res.error || 'Save failed', 'error');
  }
});

// ── Offer Modal ──
function openOfferModal(id, currentStatus) {
  document.getElementById('of-id').value     = id;
  document.getElementById('of-status').value = currentStatus;
  document.getElementById('of-date').value   = '';
  document.getElementById('of-deadline').value = '';
  openModal('modal-offer');
}

document.getElementById('btn-save-offer').addEventListener('click', async () => {
  const id   = document.getElementById('of-id').value;
  const body = {
    offerStatus:   document.getElementById('of-status').value,
    offerDate:     document.getElementById('of-date').value || undefined,
    offerDeadline: document.getElementById('of-deadline').value || undefined,
  };
  const res = await apiFetch(`/api/selection/${id}/offer`, { method: 'PATCH', body: JSON.stringify(body) });
  if (res.success) {
    showToast('Offer status updated!');
    closeModal('modal-offer');
    loadSelections();
  } else {
    showToast(res.error || 'Update failed', 'error');
  }
});

// ── Delete ──
async function deleteSelection(id) {
  if (!confirm('Delete this selection record?')) return;
  const res = await apiFetch(`/api/selection/${id}`, { method: 'DELETE' });
  if (res.success) { showToast('Record deleted', 'info'); loadSelections(); }
  else showToast(res.error, 'error');
}

// ── Filters ──
['filter-final','filter-offer'].forEach(id => document.getElementById(id).addEventListener('change', loadSelections));
let sTimer;
document.getElementById('search-sel').addEventListener('input', () => { clearTimeout(sTimer); sTimer = setTimeout(loadSelections, 350); });

loadSelections();
