const API_URL = "https://script.google.com/macros/s/AKfycbxoy1BtwMxRNgnqdr83FOs7_c8N7Q_WWxFbK9wDELTArapeo6cHM7HV6TbtcCsNr1rKaw/exec";

function formatNaira(amount) {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

function renderTracker(data) {
  const listEl = document.getElementById("contributor-list");
  const totalTargetEl = document.getElementById("total-target");
  const statusBadgeEl = document.getElementById("status-badge");
  const circularProgressEl = document.getElementById("circular-progress");
  const overallPercentEl = document.getElementById("overall-percentage");
  const ring = document.getElementById("overall-ring");

  listEl.innerHTML = "";

  data.contributors.forEach((member) => {
    const percent = member.progress;

    const li = document.createElement("li");
    li.className = "contributor-item";

    // Creating Contributor Details
    const details = document.createElement("div");
    details.className = "contributor-details";

    const name = document.createElement("span");
    name.className = "contributor-name";
    name.textContent = member.name;

    const amount = document.createElement("span");
    amount.className = "contributor-amount";
    amount.textContent = formatNaira(member.assignedAmount);

    details.append(name, amount);

    // Creating Progress Section
    const progress = document.createElement("div");
    progress.className = "contributor-progress";

    const percentage = document.createElement("span");
    percentage.className = "progress-percent";
    percentage.textContent = `${percent}%`;

    const track = document.createElement("div");
    track.className = "progress-track";

    const bar = document.createElement("div");
    bar.className = "progress-bar";
    bar.style.width = `${percent}%`;

    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuenow", percent);
    bar.setAttribute("aria-valuemin", 0);
    bar.setAttribute("aria-valuemax", 100);
    bar.setAttribute("aria-label", `${member.name}'s contribution progress`);

    track.appendChild(bar);
    progress.append(percentage, track);

    li.append(details, progress);
    listEl.appendChild(li);

  });

  // Hero Card Scripts
  const overallPercent = data.overallProgress;

  totalTargetEl.textContent = formatNaira(data.projectTarget);
  
  circularProgressEl.style.setProperty("--progress", overallPercent);
  circularProgressEl.setAttribute("aria-valuenow", overallPercent);
  overallPercentEl.textContent = `${overallPercent}%`;

  const radius = 72;
  const circumference = 2 * Math.PI * radius;

  ring.style.strokeDasharray = circumference;
  ring.style.strokeDashoffset = circumference - (overallPercent / 100) * circumference;

  // Project Status
  if  (data.status === "COMPLETED") {
    statusBadgeEl.textContent = "COMPLETED";
    statusBadgeEl.style.backgroundColor = "rgba(34, 197, 94, 0.22)";
    statusBadgeEl.style.color = "#86EFAC";
  } else {
    statusBadgeEl.textContent = "ONGOING";
    statusBadgeEl.style.backgroundColor = "#82ACFA3B";
    statusBadgeEl.style.color = "#87C5FF";
  }

}

// Fetching Data from Google Apps Script
async function fetchTrackerData() {
  const loadingScreen = document.getElementById("loading-screen");
  const loadingMessage = document.getElementById("loading-message");
  const loader = document.getElementById("loader");
  const retryButton = document.getElementById("retry-button");
  const main = document.querySelector("main");

  loadingScreen.classList.remove("hidden");
  loadingMessage.textContent = "Loading contributions...";
  loader.style.display = "block";
  retryButton.hidden = true;

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    renderTracker(data);

    main.classList.add("loaded");

    loadingScreen.classList.add("hidden");


  } catch (error) {
    console.error("Unable to load tracker data:", error);

    loader.style.display = "none";

    loadingMessage.textContent = "We couldn't load contributions. Please check your connection and try again.";

    retryButton.hidden = false;
  }
  
}

document.getElementById("retry-button").addEventListener("click", fetchTrackerData);

fetchTrackerData();

setInterval(fetchTrackerData, 60000);