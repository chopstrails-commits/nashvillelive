const rangeLabels = {
  today: "Today",
  week: "This Week",
  month: "This Month",
};

function formatDate(event) {
  if (!event.datetime) return event.date;
  const date = new Date(event.datetime);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatEventTime(event) {
  if (event.time) return event.time;
  if (!event.datetime) return "Time TBA";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.datetime));
}

function eventArtwork(event) {
  const image = officialImage(event);
  if (!image) return "";
  return `<div class="event-art"><img src="${image}" alt="" loading="lazy" onerror="this.closest('.event-card')?.classList.add('no-image'); this.closest('.event-art')?.remove();"></div>`;
}

function officialImage(event) {
  return event.image || venueById(event.venue_id)?.image || "";
}

function eventCard(event) {
  const badgeClass = event.verified ? "badge" : "badge unverified";
  const ticket = event.ticket_url
    ? `<a class="ticket-link" href="${event.ticket_url}" target="_blank" rel="noreferrer">Tickets</a>`
    : "";
  return `
    <article class="event-card ${officialImage(event) ? "" : "no-image"}">
      ${eventArtwork(event)}
      <div class="event-body">
        <div class="badge-row">
          <span class="${badgeClass}">${event.verification_label}</span>
        </div>
        <h3>${event.title}</h3>
        <div class="event-meta">
          <span>${event.venue}</span>
          <span>${formatDate(event)} ${formatEventTime(event)}</span>
        </div>
        ${ticket}
      </div>
    </article>
  `;
}

function renderEvents(events) {
  const grid = document.querySelector("#eventGrid");
  document.querySelector("#eventsHeading").textContent = AppState.selectedDate
    ? new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date(`${AppState.selectedDate}T12:00:00`))
    : rangeLabels[AppState.range];
  if (!events.length) {
    grid.innerHTML = `<div class="empty-state">No shows match the current view.</div>`;
    return;
  }
  grid.innerHTML = events.map(eventCard).join("");
}

function renderFeatured(events) {
  const card = document.querySelector("#featuredCard");
  const featured = events[0] || AppState.events[0];
  if (!featured) {
    card.className = "featured-card";
    card.innerHTML = `<div class="featured-content"><h3>No verified shows found today</h3></div>`;
    return;
  }

  const official = officialImage(featured);
  const image = official ? `<img src="${official}" alt="" loading="lazy" onerror="this.closest('.featured-card')?.classList.add('no-image'); this.closest('.featured-image')?.remove();">` : "";
  card.className = `featured-card ${official ? "" : "no-image"}`;
  card.innerHTML = `
    ${official ? `<div class="featured-image">${image}</div>` : ""}
    <div class="featured-content">
      <div class="feature-kicker">
        <span>${featured.verification_label}</span>
        <span>${featured.venue}</span>
      </div>
      <h3>${featured.title}</h3>
      <div class="featured-meta">${formatDate(featured)} &middot; ${formatEventTime(featured)}</div>
      <div class="featured-actions">
        <a class="ticket-link" href="${featured.ticket_url}" target="_blank" rel="noreferrer">Tickets</a>
        <a class="venue-link" href="${featured.venue_url}">Venue</a>
      </div>
    </div>
  `;
}

async function updateCounts() {
  return Promise.resolve();
}

async function loadEvents() {
  const request = {
    range: AppState.range,
    venues: selectedVenueIds(),
    search: AppState.search,
  };
  if (AppState.selectedDate) {
    request.dateFrom = AppState.selectedDate;
    request.dateTo = AppState.selectedDate;
  }
  const events = await NashvilleApi.getEvents(request);
  AppState.events = events;
  renderEvents(events);
  if (AppState.range === "today") {
    renderFeatured(events);
  }
}

function monthBounds(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { start, end };
}

function isoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function loadCalendarEvents() {
  const { start, end } = monthBounds(AppState.calendarDate);
  AppState.monthEvents = await NashvilleApi.getEvents({
    range: "month",
    venues: selectedVenueIds(),
    search: AppState.search,
    dateFrom: isoDate(start),
    dateTo: isoDate(end),
  });
  renderCalendar();
}

function renderCalendar() {
  const grid = document.querySelector("#calendarGrid");
  const title = document.querySelector("#calendarTitle");
  const clearButton = document.querySelector("#clearDateFilter");
  const { start, end } = monthBounds(AppState.calendarDate);
  title.textContent = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(start);
  clearButton.hidden = !AppState.selectedDate;

  const eventsByDate = AppState.monthEvents.reduce((groups, event) => {
    groups[event.date] = groups[event.date] || [];
    groups[event.date].push(event);
    return groups;
  }, {});

  const cells = [];
  for (let index = 0; index < start.getDay(); index += 1) {
    cells.push(`<div class="calendar-day empty" aria-hidden="true"></div>`);
  }

  for (let day = 1; day <= end.getDate(); day += 1) {
    const current = new Date(start.getFullYear(), start.getMonth(), day);
    const dateKey = isoDate(current);
    const events = eventsByDate[dateKey] || [];
    const selected = AppState.selectedDate === dateKey ? "selected" : "";
    const eventLinks = events.slice(0, 2).map((event) => (
      `<a class="calendar-event" href="event.html?id=${encodeURIComponent(event.id)}">${event.title}</a>`
    )).join("");
    const more = events.length > 2 ? `<span class="calendar-more">+ ${events.length - 2} more</span>` : "";
    cells.push(`
      <div class="calendar-day ${selected}" role="button" tabindex="0" data-date="${dateKey}" aria-label="${dateKey}">
        <span class="calendar-date">${day}</span>
        <div class="calendar-events">${eventLinks}${more}</div>
      </div>
    `);
  }

  grid.innerHTML = cells.join("");
  grid.querySelectorAll(".calendar-day[data-date]").forEach((cell) => {
    const selectDate = () => {
      AppState.selectedDate = cell.dataset.date;
      renderCalendar();
      loadEvents();
    };
    cell.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      selectDate();
    });
    cell.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectDate();
      }
    });
  });
}

function bindCalendar() {
  document.querySelector("#prevMonth").addEventListener("click", () => {
    AppState.calendarDate = new Date(AppState.calendarDate.getFullYear(), AppState.calendarDate.getMonth() - 1, 1);
    loadCalendarEvents();
  });
  document.querySelector("#nextMonth").addEventListener("click", () => {
    AppState.calendarDate = new Date(AppState.calendarDate.getFullYear(), AppState.calendarDate.getMonth() + 1, 1);
    loadCalendarEvents();
  });
  document.querySelector("#clearDateFilter").addEventListener("click", () => {
    AppState.selectedDate = "";
    renderCalendar();
    loadEvents();
  });
}

function bindSegments() {
  document.querySelectorAll(".segment").forEach((segment) => {
    segment.addEventListener("click", () => {
      document.querySelectorAll(".segment").forEach((item) => item.classList.remove("active"));
      segment.classList.add("active");
      AppState.range = segment.dataset.range;
      AppState.selectedDate = "";
      renderCalendar();
      loadEvents();
    });
  });
}

async function refreshDiscovery() {
  await Promise.all([loadCalendarEvents(), loadEvents()]);
}

async function init() {
  const venues = await NashvilleApi.getVenues();
  setVenues(venues);
  bindSegments();
  bindCalendar();
  bindFilterActions(refreshDiscovery);
  bindSearch(refreshDiscovery);
  renderVenueChips(refreshDiscovery);
  await refreshDiscovery();
}

init().catch((error) => {
  document.querySelector("#eventGrid").innerHTML = `<div class="empty-state">${error.message}</div>`;
});
