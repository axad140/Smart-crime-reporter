document.addEventListener('DOMContentLoaded', () => {
  const reports = loadReports();
  const insights = computeInsights(reports);

  const trendUp = insights.trendPct >= 0;
  const trendEl = document.getElementById('stat-trend');
  trendEl.textContent = (trendUp ? '\u2191 ' : '\u2193 ') + Math.abs(insights.trendPct) + '%';
  trendEl.style.color = trendUp ? '#C2611A' : '#2E7D32';

  document.getElementById('stat-critical').textContent = insights.critical;
  document.getElementById('stat-hotspot').textContent = insights.hotspot ? insights.hotspot.label : 'Not enough data';
  document.getElementById('stat-category').textContent = insights.topCategory ? insights.topCategory.name : '\u2014';

  if (window.Chart) {
    new Chart(document.getElementById('category-chart'), {
      type: 'bar',
      data: {
        labels: insights.byCategory.map(c => c.name),
        datasets: [{ label: 'Reports', data: insights.byCategory.map(c => c.count), backgroundColor: '#1B3A57', borderRadius: 4 }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { autoSkip: false, maxRotation: 40, minRotation: 20 }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { precision: 0 } }
        }
      }
    });

    new Chart(document.getElementById('trend-chart'), {
      type: 'line',
      data: {
        labels: insights.byDay.map(d => d.date),
        datasets: [{
          label: 'Reports', data: insights.byDay.map(d => d.count),
          borderColor: '#C0392B', backgroundColor: 'rgba(192,57,43,0.08)',
          fill: true, tension: 0.25, pointRadius: 3, pointBackgroundColor: '#C0392B'
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 } },
          x: { grid: { display: false } }
        }
      }
    });
  }
});
