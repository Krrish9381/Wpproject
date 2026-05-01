// Candidates & Shortlisting JS

let allCandidates = [];
let editingId = null;

// ── Load & Render ──
async function loadCandidates() {
  const status = document.getElementById('filter-status').value;
  const dept   = document.getElementById('filter-dept').value;
  const search = document.getElementById('search-input').value;

  let url = '/api/candidates?';
  if (status) url += `status=${encodeURIComponent(status)}&`;
  if (dept)   url += `department=${encodeURIComponent(dept)}&`;
  if (search) url += `search=${encodeURIComponent(search)}`;

  const data = await apiFetch(url);
  allCandidates = data.data || [];
  renderTable(allCandidates);
  updateStats(allCandidates);
}

function renderTable(candidates) {
  const tbody = document.getElementById('candidates-tbody');
  if (!candidates.length) {
    tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="empty-icon">👥</div><p>No candidates found. Click <strong>+ Add Candidate</strong> to get started.</p></div></td></tr>`;
    return;
  }
  tbody.innerHTML = candidates.map((c, i) => `
    <tr>
      <td style="color:var(--gray-400)">${i + 1}</td>
      <td class="td-name">${c.name}</td>
      <td class="td-roll">${c.rollNo}</td>
      <td>${c.department}</td>
      <td>${c.applyingFor || '–'}</td>
      <td><span style="color:var(--gold-light);font-weight:700">${c.cgpa ?? '–'}</span></td>
      <td>${statusBadge(c.status)}</td>
      <td style="color:var(--gray-400);font-size:12px">${formatDate(c.appliedDate)}</td>
      <td>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-secondary btn-sm" onclick="openEditModal('${c._id}')">✏️</button>
          <button class="btn btn-success btn-sm"   onclick="openStatusModal('${c._id}','${c.status}')">🔄</button>
          <button class="btn btn-danger btn-sm"    onclick="deleteCandidate('${c._id}')">🗑️</button>
        </div>
      </td>
    </tr>`).join('');
}

function updateStats(candidates) {
  document.getElementById('sc-total').textContent   = candidates.length;
  document.getElementById('sc-applied').textContent = candidates.filter(c => c.status === 'Applied').length;
  document.getElementById('sc-short').textContent   = candidates.filter(c => c.status === 'Shortlisted').length;
  document.getElementById('sc-rej').textContent     = candidates.filter(c => c.status === 'Rejected').length;
}

// ── Add / Edit ──
document.getElementById('btn-add-candidate').addEventListener('click', () => {
  editingId = null;
  document.getElementById('modal-title').textContent = 'Add Candidate';
  document.getElementById('form-candidate').reset();
  document.getElementById('f-id').value = '';
  openModal('modal-candidate');
});

async function openEditModal(id) {
  const data = await apiFetch(`/api/candidates/${id}`);
  const c = data.data;
  editingId = id;
  document.getElementById('modal-title').textContent = 'Edit Candidate';
  document.getElementById('f-id').value     = c._id;
  document.getElementById('f-name').value   = c.name;
  document.getElementById('f-roll').value   = c.rollNo;
  document.getElementById('f-email').value  = c.email;
  document.getElementById('f-phone').value  = c.phone || '';
  document.getElementById('f-dept').value   = c.department;
  document.getElementById('f-cgpa').value   = c.cgpa ?? '';
  document.getElementById('f-role').value   = c.applyingFor || '';
  document.getElementById('f-status').value = c.status;
  document.getElementById('f-sreason').value= c.shortlistReason || '';
  document.getElementById('f-rreason').value= c.rejectReason || '';
  openModal('modal-candidate');
}

document.getElementById('btn-save-candidate').addEventListener('click', async () => {
  const body = {
    name: document.getElementById('f-name').value.trim(),
    rollNo: document.getElementById('f-roll').value.trim(),
    email: document.getElementById('f-email').value.trim(),
    phone: document.getElementById('f-phone').value.trim(),
    department: document.getElementById('f-dept').value,
    cgpa: parseFloat(document.getElementById('f-cgpa').value) || undefined,
    applyingFor: document.getElementById('f-role').value.trim(),
    status: document.getElementById('f-status').value,
    shortlistReason: document.getElementById('f-sreason').value.trim(),
    rejectReason: document.getElementById('f-rreason').value.trim(),
  };

  if (!body.name || !body.rollNo || !body.email) {
    showToast('Name, Roll No and Email are required!', 'error'); return;
  }

  const method = editingId ? 'PUT' : 'POST';
  const url    = editingId ? `/api/candidates/${editingId}` : '/api/candidates';
  const res = await apiFetch(url, { method, body: JSON.stringify(body) });

  if (res.success) {
    showToast(editingId ? 'Candidate updated!' : 'Candidate added!');
    closeModal('modal-candidate');
    loadCandidates();
  } else {
    showToast(res.error || 'Something went wrong', 'error');
  }
});

// ── Status Update ──
function openStatusModal(id, currentStatus) {
  document.getElementById('s-id').value = id;
  document.getElementById('s-status').value = currentStatus;
  document.getElementById('s-sreason').value = '';
  document.getElementById('s-rreason').value = '';
  openModal('modal-status');
}

document.getElementById('btn-save-status').addEventListener('click', async () => {
  const id = document.getElementById('s-id').value;
  const body = {
    status: document.getElementById('s-status').value,
    shortlistReason: document.getElementById('s-sreason').value.trim(),
    rejectReason: document.getElementById('s-rreason').value.trim(),
  };
  const res = await apiFetch(`/api/candidates/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) });
  if (res.success) {
    showToast('Status updated!');
    closeModal('modal-status');
    loadCandidates();
  } else {
    showToast(res.error || 'Update failed', 'error');
  }
});

// ── Delete ──
async function deleteCandidate(id) {
  if (!confirm('Delete this candidate? This cannot be undone.')) return;
  const res = await apiFetch(`/api/candidates/${id}`, { method: 'DELETE' });
  if (res.success) { showToast('Candidate deleted', 'info'); loadCandidates(); }
  else showToast(res.error, 'error');
}

// ── Filters ──
['filter-status','filter-dept'].forEach(id => document.getElementById(id).addEventListener('change', loadCandidates));
let searchTimer;
document.getElementById('search-input').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadCandidates, 350); });

// Init
loadCandidates();
