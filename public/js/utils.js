// ── Shared utility functions used by all pages ──

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('open');
  });
});

function statusBadge(status) {
  const map = {
    'Applied':       'badge-applied',
    'Shortlisted':   'badge-shortlisted',
    'Rejected':      'badge-rejected',
    'On Hold':       'badge-onhold',
    'Selected':      'badge-selected',
    'Pending':       'badge-pending',
    'Waitlisted':    'badge-waitlisted',
    'Not Issued':    'badge-pending',
    'Offer Sent':    'badge-sent',
    'Offer Accepted':'badge-accepted',
    'Offer Declined':'badge-declined',
    'Offer Revoked': 'badge-rejected',
  };
  const cls = map[status] || 'badge-pending';
  return `<span class="badge ${cls}">${status}</span>`;
}

function gradeColor(grade) {
  if (['A+','A'].includes(grade)) return '#22c55e';
  if (grade === 'B')              return '#60a5fa';
  if (grade === 'C')              return '#f59e0b';
  if (['D','F','Fail'].includes(grade)) return '#ef4444';
  return '#8896b3';
}

function formatDate(d) {
  if (!d) return '–';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  return res.json();
}
