

const STORAGE_KEY = "fleet_data_v1";
const DEFAULT_IMG = "https://images.unsplash.com/photo-1542367597-19997d2b0f3b?auto=format&fit=crop&w=800&q=60";

// DOM refs
const regNoEl = document.getElementById("regNo");
const categoryEl = document.getElementById("category");
const driverEl = document.getElementById("driver");
const isAvailableEl = document.getElementById("isAvailable");
const addFleetBtn = document.getElementById("addFleetBtn");

const cardsGrid = document.getElementById("cardsGrid");

// navbar filters
const navCategoryFilter = document.getElementById("navCategoryFilter");
const navAvailabilityFilter = document.getElementById("navAvailabilityFilter");
const clearFiltersBtn = document.getElementById("clearFilters");

// load data from localStorage
function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try { return JSON.parse(raw); }
  catch(e){ return []; }
}

// save data
function saveData(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

// initial data array
let fleets = loadData();

// helper: sanitize text for display (basic)
function escapeHtml(str) {
  return String(str || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

// render function with current filters
function render() {
  const categoryFilter = navCategoryFilter.value;
  const availabilityFilter = navAvailabilityFilter.value;

  // filter
  let toShow = fleets.slice();
  if (categoryFilter !== "All") {
    toShow = toShow.filter(f => f.category === categoryFilter);
  }
  if (availabilityFilter !== "All") {
    toShow = toShow.filter(f => f.isAvailable === availabilityFilter);
  }

  // clear grid
  cardsGrid.innerHTML = "";

  if (toShow.length === 0) {
    cardsGrid.innerHTML = `<p style="color:#666">No vehicles to show.</p>`;
    return;
  }

  toShow.forEach((f, idx) => {
    const card = document.createElement("div");
    card.className = "vehicle-card";

    // build inner HTML (escape user input)
    card.innerHTML = `
      <img src="${escapeHtml(f.imageUrl || DEFAULT_IMG)}" alt="vehicle image" />
      <div class="card-body">
        <div class="card-title">${escapeHtml(f.regNo)}</div>
        <div class="card-sub">Category: ${escapeHtml(f.category)} • Driver: <span class="driver-name">${escapeHtml(f.driver)}</span></div>
        <div class="card-sub">Availability: <span class="avail">${escapeHtml(f.isAvailable)}</span></div>
      </div>
      <div class="card-actions">
        <button class="action update">Update Driver</button>
        <button class="action toggle">Change Availability</button>
        <button class="action delete">Delete Vehicle</button>
      </div>
    `;

    // attach event handlers to this card
    const updateBtn = card.querySelector(".update");
    const toggleBtn = card.querySelector(".toggle");
    const deleteBtn = card.querySelector(".delete");
    const driverNameSpan = card.querySelector(".driver-name");
    const availSpan = card.querySelector(".avail");

    // find original index in fleets array by matching unique combination
    const origIndex = fleets.findIndex(item =>
      item.regNo === f.regNo &&
      item.category === f.category &&
      item.driver === f.driver &&
      item.imageUrl === f.imageUrl
    );

    // Update driver
    updateBtn.addEventListener("click", () => {
      const newName = prompt("Enter new driver name:", f.driver || "");
      if (newName === null) return; // user pressed cancel
      if (newName.trim() === "") {
        alert("Driver name cannot be empty.");
        return;
      }
      // update model
      fleets[origIndex].driver = newName.trim();
      saveData(fleets);
      // update UI immediately
      driverNameSpan.textContent = fleets[origIndex].driver;
    });

    // Change availability
    toggleBtn.addEventListener("click", () => {
      const current = fleets[origIndex].isAvailable;
      fleets[origIndex].isAvailable = current === "Available" ? "Unavailable" : "Available";
      saveData(fleets);
      availSpan.textContent = fleets[origIndex].isAvailable;
    });

    // Delete with confirm
    deleteBtn.addEventListener("click", () => {
      const ok = confirm("Are you sure you want to delete this vehicle?");
      if (!ok) return;
      // remove from fleets array
      fleets.splice(origIndex, 1);
      saveData(fleets);
      // re-render with current filters
      render();
    });

    cardsGrid.appendChild(card);
  });
}

// Add Fleet handler
addFleetBtn.addEventListener("click", () => {
  const regNo = regNoEl.value.trim();
  const category = categoryEl.value;
  const driver = driverEl.value.trim();
  const isAvailable = isAvailableEl.value;

  // validation of required fields
  if (!regNo) { alert("Please enter registration number."); return; }
  if (!driver) { alert("Please enter driver name."); return; }

  // create object
  const vehicle = {
    regNo,
    category,
    driver,
    isAvailable,
    imageUrl: DEFAULT_IMG
  };

  // push, save, render
  fleets.push(vehicle);
  saveData(fleets);
  // clear form
  regNoEl.value = "";
  driverEl.value = "";
  categoryEl.value = "Auto";
  isAvailableEl.value = "Available";

  // render with current filters
  render();
});

// Filters handlers
navCategoryFilter.addEventListener("change", render);
navAvailabilityFilter.addEventListener("change", render);

// Clear filters
clearFiltersBtn.addEventListener("click", () => {
  navCategoryFilter.value = "All";
  navAvailabilityFilter.value = "All";
  render();
});

// initial render on page load
render();
