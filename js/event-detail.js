function getEventId() {
  return new URLSearchParams(window.location.search).get("id") || "";
}

function formatDetailDate(event) {
  if (!event.datetime) return event.date;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(event.datetime));
}

function formatDetailTime(event) {
  if (event.time) return event.time;
  if (!event.datetime) return "Time TBA";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.datetime));
}

async function initEventDetail() {
  const id = getEventId();
  if (!id) throw new Error("Event not found");
  const [event, venues] = await Promise.all([NashvilleApi.getEvent(id), NashvilleApi.getVenues()]);
  const venue = venues.find((item) => item.id === event.venue_id);
  const image = event.image || venue?.image || "";
  document.title = `${event.title} | Nashville Live`;
  const target = document.querySelector("#eventDetail");
  target.className = `venue-hero ${image ? "" : "no-image"}`;
  target.innerHTML = `
    ${image ? `<div class="venue-image"><img src="${image}" alt="" loading="lazy" onerror="this.closest('.venue-hero')?.classList.add('no-image'); this.closest('.venue-image')?.remove();"></div>` : ""}
    <div class="venue-copy">
      <p class="eyebrow">Venue Verified</p>
      <h1>${event.title}</h1>
      <p>${event.venue}</p>
      <div class="venue-detail-list">
        <span>${formatDetailDate(event)} ${formatDetailTime(event)}</span>
        <span>Official Venue Source</span>
        <span>Updated Recently</span>
      </div>
      <a class="ticket-link" href="${event.ticket_url}" target="_blank" rel="noreferrer">Tickets</a>
    </div>
  `;
}

initEventDetail().catch((error) => {
  document.querySelector("#eventDetail").className = "venue-hero";
  document.querySelector("#eventDetail").innerHTML = `<div class="venue-copy"><h1>${error.message}</h1></div>`;
});
