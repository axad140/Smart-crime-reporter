document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('track-form');
  const errorBox = document.getElementById('track-error');
  const resultBox = document.getElementById('track-result');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = document.getElementById('track-input').value.trim();
    if (!val) { showError('Enter a case ID or tracking code.'); return; }

    const report = findByCode(val);
    if (!report) {
      showError("No case found for that code. Double check it and try again.");
      resultBox.style.display = 'none';
      return;
    }
    errorBox.style.display = 'none';
    renderResult(report);
  });

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
  }

  function renderResult(r) {
    const idx = STATUS_FLOW.indexOf(r.status);
    const stepsHtml = STATUS_FLOW.map((s, i) => {
      const cls = i < idx ? 'done' : i === idx ? 'current' : '';
      return `<li class="${cls}">
        <div>
          <strong>${STATUS_LABEL[s]}</strong>
          ${i === idx ? '<div class="hint" style="margin-top:2px;">Current stage</div>' : ''}
        </div>
      </li>`;
    }).join('');

    resultBox.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <span class="stat-label">Case ID</span>
            <div class="mono" style="font-size:17px; font-weight:700; color:var(--navy-dark);">${r.id}</div>
          </div>
          ${statusBadge(r.status)}
        </div>
        <div class="row-meta" style="margin-bottom:16px;">
          <span>${escapeHtml(r.category)}</span>
          <span>${severityDot(r.severity)} ${r.severity} severity</span>
          <span>Filed ${timeAgo(r.createdAt)}</span>
        </div>
        <p>${escapeHtml(r.description)}</p>
        <ul class="timeline">${stepsHtml}</ul>
      </div>
    `;
    resultBox.style.display = 'block';
  }
});
