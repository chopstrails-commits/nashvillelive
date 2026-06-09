const AppState = {
  range: "today",
  search: "",
  venues: [],
  selectedVenueIds: new Set(),
  sortMode: "trending",
  events: [],
  monthEvents: [],
  calendarDate: new Date(`${window.NASHVILLE_STATIC_DATA?.today || new Date().toISOString().slice(0, 10)}T12:00:00`),
  selectedDate: "",
};

function setVenues(venues) {
  AppState.venues = venues;
  AppState.selectedVenueIds = new Set(venues.map((venue) => venue.id));
}

function selectedVenueIds() {
  return Array.from(AppState.selectedVenueIds);
}

function venueById(id) {
  return AppState.venues.find((venue) => venue.id === id);
}
