document.addEventListener('DOMContentLoaded', () => {
  const categorySelect = document.getElementById('category');
  CATEGORIES.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    categorySelect.appendChild(opt);
  });

  let severity = 'medium';
  const sevRow = document.getElementById('severity-row');
  sevRow.innerHTML = SEVERITIES.map(s =>
    `<button type="button" class="severity-btn${s.id === severity ? ' active' : ''}" data-id="${s.id}">
      <span class="dot dot-${s.id}"></span>${s.label}
    </button>`
  ).join('');
  sevRow.querySelectorAll('.severity-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      severity = btn.dataset.id;
      sevRow.querySelectorAll('.severity-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  let coords = null;
  const geoBtn = document.getElementById('geo-btn');
  const geoResult = document.getElementById('geo-result');
  geoBtn.addEventListener('click', () => {
    if (!navigator.geolocation) { geoResult.textContent = "Location isn't available in this browser."; return; }
    geoResult.textContent = 'Detecting\u2026';
    navigator.geolocation.getCurrentPosition(
      pos => {
        coords = { lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) };
        geoResult.textContent = coords.lat + ', ' + coords.lng;
      },
      () => { geoResult.textContent = "Location wasn't shared \u2014 that's fine, the area field above still works."; },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  let files = [];
  const fileInput = document.getElementById('evidence');
  const fileList = document.getElementById('file-list');
  document.querySelector('.dropzone').addEventListener('click', e => {
    if (e.target !== fileInput) { /* label already triggers input */ }
  });
  fileInput.addEventListener('change', e => {
    Array.from(e.target.files || []).forEach(f => {
      files.push({ name: f.name, sizeKB: Math.max(1, Math.round(f.size / 1024)) });
    });
    e.target.value = '';
    renderFiles();
  });
  function renderFiles() {
    fileList.innerHTML = files.map((f, i) =>
      `<span class="file-chip">&#128196; ${escapeHtml(f.name)} <button type="button" data-i="${i}">&times;</button></span>`
    ).join('');
    fileList.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        files.splice(+btn.dataset.i, 1);
        renderFiles();
      });
    });
  }

  const form = document.getElementById('report-form');
  const errorBox = document.getElementById('form-error');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const category = categorySelect.value;
    const description = document.getElementById('description').value.trim();
    const area = document.getElementById('area').value.trim();

    if (!category) { showError('Select a category before submitting.'); return; }
    if (description.length < 20) { showError('Add a bit more detail \u2014 at least 20 characters.'); return; }
    errorBox.style.display = 'none';

    const report = {
      trackingCode: randCode(),
      category, description, severity,
      status: 'reported',
      location: { lat: coords ? coords.lat : null, lng: coords ? coords.lng : null, label: area || null },
      evidence: files,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const created = addReport(report);

    document.getElementById('out-case-id').textContent = created.id;
    document.getElementById('out-tracking-code').textContent = created.trackingCode;
    document.getElementById('form-view').style.display = 'none';
    document.getElementById('confirm-view').style.display = 'block';
  });

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
  }

  document.getElementById('reset-btn').addEventListener('click', () => {
    window.location.reload();
  });
});
