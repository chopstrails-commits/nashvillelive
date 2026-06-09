const StaticData = window.NASHVILLE_STATIC_DATA || {
  today: new Date().toISOString().slice(0, 10),
  venues: [],
  events: [],
  sourceReports: [],
};

function parseLocalDate(value) {
  return new Date(`${value}T12:00:00`);
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function eventSortValue(event) {
  if (event.datetime) return new Date(event.datetime).getTime();
  return parseLocalDate(event.date).getTime();
}

function withinDateRange(event, start, end) {
  return event.date >= start && event.date <= end;
}

function matchesSearch(event, search) {
  const needle = search.trim().toLowerCase();
  if (!needle) return true;
  return [event.title, event.venue, event.subtitle, ...(event.genres || [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

function normalizeInternalLink(url) {
  if (!url) return url;
  return url.startsWith("/") ? url.slice(1) : url;
}

function cloneEvent(event) {
  return {
    ...event,
    venue_url: normalizeInternalLink(event.venue_url || `venue.html?id=${encodeURIComponent(event.venue_id)}`),
  };
}

const NashvilleApi = {
  async getEvents({ range = "month", venues = [], search = "", dateFrom = "", dateTo = "" } = {}) {
    const today = parseLocalDate(StaticData.today);
    let start = dateFrom || StaticData.today;
    let end = dateTo || StaticData.today;

    if (!dateFrom || !dateTo) {
      if (range === "week") {
        end = toIsoDate(addDays(today, 7));
      } else if (range === "month") {
        end = toIsoDate(addDays(today, 31));
      }
    }

    const selectedVenues = new Set(venues);
    return StaticData.events
      .map(cloneEvent)
      .filter((event) => withinDateRange(event, start, end))
      .filter((event) => !selectedVenues.size || selectedVenues.has(event.venue_id))
      .filter((event) => matchesSearch(event, search))
      .sort((a, b) => eventSortValue(a) - eventSortValue(b));
  },

  async getEvent(id) {
    const event = StaticData.events.find((item) => item.id === id);
    if (!event) throw new Error("Event not found");
    return cloneEvent(event);
  },

  async getVenues() {
    return [...StaticData.venues].sort((a, b) => a.name.localeCompare(b.name));
  },

  async getVenue(id) {
    const venue = StaticData.venues.find((item) => item.id === id);
    if (!venue) throw new Error("Venue not found");
    return { ...venue };
  },

  async getVenueEvents(id) {
    return StaticData.events
      .map(cloneEvent)
      .filter((event) => event.venue_id === id && event.date >= StaticData.today)
      .sort((a, b) => eventSortValue(a) - eventSortValue(b));
  },

  async getVenueSourceReport(id) {
    const report = StaticData.sourceReports.find((item) => item.venue_id === id);
    if (!report) throw new Error("Source report not found");
    return { ...report };
  },

  async getSourceReports() {
    return [...StaticData.sourceReports].sort((a, b) => a.venue_name.localeCompare(b.venue_name));
  },
};
