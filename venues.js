function getVenueId() {
  return new URLSearchParams(window.location.search).get("id") || "";
}

function formatVenueDate(event) {
  if (!event.datetime) return event.date;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(event.datetime));
}

function formatVenueTime(event) {
  if (event.time) return event.time;
  if (!event.datetime) return "Time TBA";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.datetime));
}

function venueEventCard(event) {
  const official = event.image || window.currentVenue?.image || "";
  const image = official ? `<div class="event-art"><img src="${official}" alt="" loading="lazy" onerror="this.closest('.event-card')?.classList.add('no-image'); this.closest('.event-art')?.remove();"></div>` : "";
  return `
    <article class="event-card ${event.image ? "" : "no-image"}">
      ${image}
      <div class="event-body">
        <span class="badge">${event.verification_label}</span>
        <h3>${event.title}</h3>
        <div class="event-meta">
          <span>${formatVenueDate(event)} ${formatVenueTime(event)}</span>
          <span>${event.subtitle || event.venue}</span>
        </div>
        <a class="ticket-link" href="${event.ticket_url}" target="_blank" rel="noreferrer">Tickets</a>
      </div>
    </article>
  `;
}

function renderVenueHero(venue) {
  const hero = document.querySelector("#venueHero");
  const image = venue.image ? `<div class="venue-image"><img src="${venue.image}" alt="" loading="lazy" onerror="this.closest('.venue-hero')?.classList.add('no-image'); this.closest('.venue-image')?.remove();"></div>` : "";
  hero.className = "venue-hero";
  hero.innerHTML = `
    ${image}
    <div class="venue-copy">
      <p class="eyebrow">Official venue calendar</p>
      <h1>${venue.name}</h1>
      <p>${venue.description}</p>
      <div class="venue-detail-list">
        <span>${venue.address}</span>
        <span>${venue.capacity ? `${venue.capacity.toLocaleString()} capacity` : "Capacity unavailable"}</span>
        <a href="${venue.website}" target="_blank" rel="noreferrer">${venue.website}</a>
      </div>
      <a class="ticket-link" href="${venue.calendar_url}" target="_blank" rel="noreferrer">Calendar</a>
    </div>
  `;
}

function renderSourceReport(report) {
  const target = document.querySelector("#sourceReport");
  target.innerHTML = `
    <article class="source-item">
      <span>Venue Verified</span>
      <strong>Official Venue Source</strong>
    </article>
    <article class="source-item">
      <span>Updated Recently</span>
      <strong>${new Date(report.last_refresh_timestamp).toLocaleString()}</strong>
    </article>
    <article class="source-item">
      <span>Venue Listings</span>
      <strong>${report.event_count}</strong>
    </article>
  `;
}

function renderVenueEvents(events) {
  document.querySelector("#venueEventsHeading").textContent = `${events.length} Upcoming Shows`;
  document.querySelector("#venueEventGrid").innerHTML = events.length
    ? events.map(venueEventCard).join("")
    : `<div class="empty-state">No verified upcoming shows found.</div>`;
}

async function initVenue() {
  const venueId = getVenueId();
  if (!venueId) throw new Error("Venue not found");
  const [venue, events, report] = await Promise.all([
    NashvilleApi.getVenue(venueId),
    NashvilleApi.getVenueEvents(venueId),
    NashvilleApi.getVenueSourceReport(venueId),
  ]);
  document.title = `${venue.name} | Nashville Live`;
  window.currentVenue = venue;
  renderVenueHero(venue);
  renderSourceReport(report);
  renderVenueEvents(events);
}

initVenue().catch((error) => {
  document.querySelector("#venueHero").className = "venue-hero";
  document.querySelector("#venueHero").innerHTML = `<div class="venue-copy"><h1>${error.message}</h1></div>`;
});
