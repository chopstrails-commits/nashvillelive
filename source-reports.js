function reportCard(report) {
  const isOk = report.status === "ok";
  return `
    <article class="event-card">
      <div class="event-body">
        <span class="badge ${isOk ? "" : "unverified"}">${isOk ? "Official Venue Source" : "Official Source Pending"}</span>
        <h3>${report.venue_name}</h3>
        <div class="source-grid">
          <div class="source-item">
            <span>${isOk ? "Venue Verified" : "Official Source"}</span>
            <strong>${isOk ? "Official Venue Source" : "Awaiting venue access"}</strong>
          </div>
          <div class="source-item">
            <span>${isOk ? "Updated Recently" : "Checked Recently"}</span>
            <strong>${new Date(report.last_refresh_timestamp).toLocaleString()}</strong>
          </div>
          <div class="source-item">
            <span>Venue Listings</span>
            <strong>${report.event_count}</strong>
          </div>
        </div>
      </div>
    </article>
  `;
}

async function initSourceReports() {
  const reports = await NashvilleApi.getSourceReports();
  document.querySelector("#reportCount").textContent = reports.length;
  document.querySelector("#verifiedCount").textContent = reports.filter((report) => report.status === "ok").length;
  document.querySelector("#eventCount").textContent = reports.reduce((total, report) => total + report.event_count, 0);
  document.querySelector("#reportsGrid").innerHTML = reports.map(reportCard).join("");
}

initSourceReports().catch((error) => {
  document.querySelector("#reportsGrid").innerHTML = `<div class="empty-state">${error.message}</div>`;
});
