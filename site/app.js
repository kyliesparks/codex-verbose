const endpoint = "https://ipinfo.io/json";
const fallbackEndpoint = "https://api.ipify.org?format=json";
const ipAddress = document.querySelector("#ip-address");
const stateText = document.querySelector("#state-text");
const stateDot = document.querySelector("#state-dot");
const copyButton = document.querySelector("#copy-button");
const refreshButton = document.querySelector("#refresh-button");
const updatedAt = document.querySelector("#updated-at");
const errorMessage = document.querySelector("#error-message");

function showValue(field, value) {
  document.querySelector(`[data-field="${field}"]`).textContent = value || "Not available";
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Lookup service returned HTTP ${response.status}.`);
    return await response.json();
  } finally {
    window.clearTimeout(timeout);
  }
}

async function loadNetworkInfo() {
  refreshButton.disabled = true;
  refreshButton.textContent = "Checking…";
  stateText.textContent = "Connecting";
  stateDot.style.background = "#f5c76e";
  errorMessage.hidden = true;

  try {
    let data;
    let locationAvailable = true;

    try {
      data = await fetchJson(endpoint);
      if (typeof data.ip !== "string" || !data.ip) throw new Error("The lookup response did not include an IP address.");
    } catch (primaryError) {
      console.warn("Detailed IP lookup failed; trying the IP-only fallback.", primaryError);
      data = await fetchJson(fallbackEndpoint);
      if (typeof data.ip !== "string" || !data.ip) throw new Error("The fallback response did not include an IP address.");
      locationAvailable = false;
    }

    ipAddress.textContent = data.ip;
    showValue("location", locationAvailable ? [data.city, data.region].filter(Boolean).join(", ") : "Location lookup unavailable");
    showValue("country", locationAvailable ? [data.country, data.postal].filter(Boolean).join(" · ") : "Location lookup unavailable");
    showValue("org", locationAvailable ? data.org : "Network lookup unavailable");
    showValue("timezone", locationAvailable ? data.timezone : "Not provided by fallback");
    showValue("loc", locationAvailable ? data.loc : "Not provided by fallback");
    showValue("hostname", locationAvailable ? data.hostname : "Not provided by fallback");
    updatedAt.textContent = `UPDATED ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    stateText.textContent = locationAvailable ? "Lookup complete" : "IP found · details limited";
    stateDot.style.background = "var(--aqua)";
    copyButton.disabled = false;
    if (!locationAvailable) {
      errorMessage.textContent = "Your public IP loaded, but location and network details could not be reached.";
      errorMessage.hidden = false;
    }
  } catch (error) {
    console.error("Both IP lookup services failed.", error);
    errorMessage.textContent = "Your browser or network could not reach either lookup service. Check content blockers, VPN or firewall settings, then try again.";
    errorMessage.hidden = false;
    stateText.textContent = "Lookup unavailable";
    stateDot.style.background = "#ff8e8e";
    if (ipAddress.textContent === "Checking your connection…") ipAddress.textContent = "Unavailable";
    for (const field of ["location", "country", "org", "timezone", "loc", "hostname"]) showValue(field, "Unavailable");
  } finally {
    refreshButton.disabled = false;
    refreshButton.innerHTML = 'Refresh <span aria-hidden="true">↻</span>';
  }
}

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(ipAddress.textContent);
    copyButton.textContent = "Copied";
    window.setTimeout(() => { copyButton.textContent = "Copy IP"; }, 1600);
  } catch {
    errorMessage.textContent = "Clipboard access is unavailable in this browser.";
    errorMessage.hidden = false;
  }
});

refreshButton.addEventListener("click", loadNetworkInfo);
loadNetworkInfo();
