function bindSearch(onChange) {
  const input = document.querySelector("#searchInput");
  let timeout;

  input.addEventListener("input", () => {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => {
      AppState.search = input.value.trim();
      onChange();
    }, 140);
  });
}
