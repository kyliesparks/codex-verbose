const endpoint = "https://ipinfo.io/json";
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

async function loadNetworkInfo() {
  refreshButton.disabled = true;
  refreshButton.textContent = "Checking…";
  stateText.textContent = "Connecting";
  stateDot.style.background = "#f5c76e";
  errorMessage.hidden = true;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Lookup service returned HTTP ${response.status}.`);

    const data = await response.json();
    if (typeof data.ip !== "string" || !data.ip) throw new Error("The lookup response did not include an IP address.");

    ipAddress.textContent = data.ip;
    showValue("location", [data.city, data.region].filter(Boolean).join(", "));
    showValue("country", [data.country, data.postal].filter(Boolean).join(" · "));
    showValue("org", data.org);
    showValue("timezone", data.timezone);
    showValue("loc", data.loc);
    showValue("hostname", data.hostname);
    updatedAt.textContent = `UPDATED ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    stateText.textContent = "Lookup complete";
    stateDot.style.background = "var(--aqua)";
    copyButton.disabled = false;
  } catch (error) {
    const message = error.name === "AbortError"
      ? "The lookup took too long. Check your connection and try again."
      : "We couldn’t read your network details right now. Check your connection and try again.";
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    stateText.textContent = "Lookup unavailable";
    stateDot.style.background = "#ff8e8e";
    if (ipAddress.textContent === "Checking your connection…") ipAddress.textContent = "Unavailable";
    for (const field of ["location", "country", "org", "timezone", "loc", "hostname"]) showValue(field, "Unavailable");
  } finally {
    window.clearTimeout(timeout);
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
