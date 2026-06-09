function renderVenueChips(onChange) {
  const container = document.querySelector("#venueChips");
  const venues = [...AppState.venues].sort((a, b) => {
    if (AppState.sortMode === "az") {
      return a.name.localeCompare(b.name);
    }
    return b.trending_score - a.trending_score;
  });

  container.innerHTML = venues
    .map((venue) => {
      const selected = AppState.selectedVenueIds.has(venue.id) ? "selected" : "";
      return `<button class="chip ${selected}" data-venue-id="${venue.id}" type="button">${venue.name}</button>`;
    })
    .join("");

  container.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const venueId = chip.dataset.venueId;
      if (AppState.selectedVenueIds.has(venueId)) {
        AppState.selectedVenueIds.delete(venueId);
      } else {
        AppState.selectedVenueIds.add(venueId);
      }
      renderVenueChips(onChange);
      onChange();
    });
  });
}

function bindFilterActions(onChange) {
  document.querySelector("#selectAllVenues").addEventListener("click", () => {
    AppState.selectedVenueIds = new Set(AppState.venues.map((venue) => venue.id));
    renderVenueChips(onChange);
    onChange();
  });

  document.querySelector("#clearAllVenues").addEventListener("click", () => {
    AppState.selectedVenueIds = new Set();
    renderVenueChips(onChange);
    onChange();
  });

  document.querySelector("#sortAZ").addEventListener("click", () => {
    AppState.sortMode = "az";
    renderVenueChips(onChange);
  });

  document.querySelector("#sortTrending").addEventListener("click", () => {
    AppState.sortMode = "trending";
    renderVenueChips(onChange);
  });
}
