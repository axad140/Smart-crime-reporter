document.addEventListener('DOMContentLoaded', () => {
  let reports = loadReports();
  let expandedId = null;
  let query = '';
  let statusFilter = 'all';
  let categoryFilter = 'all';

  const statusSelect = document.getElementById('status-filter');
  STATUS_FLOW.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s; opt.textContent = STATUS_LABEL[s];
    statusSelect.appendChild(opt);
  });
  const categorySelect = document.getElementById('category-filter');
  CATEGORIES.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    categorySelect.appendChild(opt);
  });

  document.getElementById('search-input').addEventListener('input', e => { query = e.target.value; render(); });
  statusSelect.addEventListener('change', e => { statusFilter = e.target.value; render(); });
  categorySelect.addEventListener('change', e => { categoryFilter = e.target.value; render(); });

  function filtered() {
    return reports.filter(r => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!r.id.toLowerCase().includes(q) && !r.trackingCode.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }

  function render() {
    const list = filtered();
    document.getElementById('case-count').textContent = list.length + ' of ' + reports.length + ' cases shown';
    const container = document.getElementById('board-list');

    if (list.length === 0) {
      container.innerHTML = '<div class="empty-state">No cases match these filters.</div>';
      return;
    }

    container.innerHTML = list.map(r => {
      const isOpen = expandedId === r.id;
      const locLabel = r.location.label || (r.location.lat ? (r.location.lat + ', ' + r.location.lng) : 'Not provided');
      const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(r.status) + 1];
      return `
        <div class="case-row">
          <div class="case-row-head" data-id="${r.id}">
            <div class="case-row-left">
              ${severityDot(r.severity)}
              <span class="mono">${r.id}</span>
              <span class="cat">${escapeHtml(r.category)}</span>
            </div>
            <div class="case-row-right">
              <span class="ts">${timeAgo(r.createdAt)}</span>
              ${statusBadge(r.status)}
              <span>${isOpen ? '&#9650;' : '&#9660;'}</span>
            </div>
          </div>
          <div class="case-row-body ${isOpen ? 'open' : ''}">
            <p>${escapeHtml(r.description)}</p>
            <div class="row-meta">
              <span>&#128205; ${escapeHtml(locLabel)}</span>
              <span>&#128196; ${r.evidence.length} file${r.evidence.length === 1 ? '' : 's'} attached</span>
              <span class="mono">Tracking: ${r.trackingCode}</span>
            </div>
            ${nextStatus
              ? `<button class="btn btn-outline btn-sm advance-btn" data-id="${r.id}">Move to ${STATUS_LABEL[nextStatus]}</button>`
              : `<span style="color:var(--green); font-weight:600; font-size:13px;">&#10003; Case closed</span>`
            }
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.case-row-head').forEach(head => {
      head.addEventListener('click', () => {
        const id = head.dataset.id;
        expandedId = expandedId === id ? null : id;
        render();
      });
    });
    container.querySelectorAll('.advance-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        reports = advanceStatus(btn.dataset.id);
        render();
      });
    });
  }

  render();
});
