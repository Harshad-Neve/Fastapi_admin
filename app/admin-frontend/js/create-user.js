const BASE_URL = "https://127.0.0.1:8001/api";
const DJANGO_BASE = "https://127.0.0.1:8000/api/v1";

let countryDataGlobal = []; // 🔥 store country data

// 🔥 Load dropdown
async function loadDropdown(id, table) {
  try {
    const res = await fetch(`${DJANGO_BASE}/otp/load-custom-data/${table}`, {
      credentials: "include"
    });

    const json = await res.json();
    console.log("Dropdown:", table, json);

    const data = json.data[table];
    const select = document.getElementById(id);

    select.innerHTML = `<option value="">Select ${table}</option>`;

    if (!data) return;

    // 🔥 Store country data globally
    if (table === "country") {
      countryDataGlobal = data;
      populateISD(data); // create ISD dropdown
    }

    data.forEach(item => {
      const opt = document.createElement("option");
      opt.value = item.id;

      if (table === "country") {
        opt.text = `${item.name} (${item.isd_code || ""})`;
        opt.dataset.isd = item.isd_code;
      } else {
        opt.text =
          item.name ||
          item.display_values ||
          item.title ||
          "Unknown";
      }

      select.appendChild(opt);
    });

  } catch (err) {
    console.error("Dropdown error:", table, err);
  }
}

// 🔥 Populate ISD dropdown
function populateISD(data) {
  const isdSelect = document.getElementById("isd_code");

  isdSelect.innerHTML = `<option value="">Select ISD</option>`;

  data.forEach(item => {
    const opt = document.createElement("option");
    opt.value = item.isd_code;
    opt.text = `${item.isd_code} (${item.name})`;
    isdSelect.appendChild(opt);
  });
}

// 🔥 Sync ISD when country changes
function setupCountryISDSync() {
  document.getElementById("country").addEventListener("change", function () {
    const selected = this.options[this.selectedIndex];
    const isd = selected.dataset.isd;

    document.getElementById("isd_code").value = isd || "";
  });
}

// 🔥 Load all dropdowns
async function loadAll() {
  await loadDropdown("country", "country");
  await loadDropdown("currency", "currency");
  await loadDropdown("language", "language");
  await loadDropdown("timezone", "timezone");
  await loadDropdown("profession", "profession");
  await loadDropdown("date_format", "date_format");
  await loadDropdown("currency_format", "digit_grouping");
}

// 🔥 Auto-fill from profile API
async function loadUserDefaults() {
  try {
    const res = await fetch(`${DJANGO_BASE}/otp/get_profile_data_by_isd_code/`, {
      method: "GET",
      credentials: "include"
    });

    const json = await res.json();
    console.log("Profile:", json);

    if (!json.success) return;

    const data = json.data;

    if (data.country) {
      document.getElementById("country").value = data.country.id;
      document.getElementById("isd_code").value = data.country.isd_code || "";
    }

    if (data.currency) {
      document.getElementById("currency").value = data.currency.id;
    }

    if (data.language) {
      document.getElementById("language").value = data.language.id;
    }

    if (data.timezone) {
      document.getElementById("timezone").value = data.timezone.id;
    }

    if (data.date_format) {
      document.getElementById("date_format").value = data.date_format.id;
    }

    if (data.currency_format) {
      document.getElementById("currency_format").value = data.currency_format.id;
    }

  } catch (err) {
    console.error("Profile load error:", err);
  }
}

// 🔥 Validation
function validateForm() {
  let valid = true;

  function setError(id, message) {
    document.getElementById("error_" + id).innerText = message;
    if (message) valid = false;
  }

  setError("email", document.getElementById("email").value ? "" : "Email required");
  setError("password", document.getElementById("password").value ? "" : "Password required");
  setError("first_name", document.getElementById("first_name").value ? "" : "First name required");
  setError("display_name", document.getElementById("display_name").value ? "" : "Display name required");
  setError("isd_code", document.getElementById("isd_code").value ? "" : "ISD required");

  return valid;
}

// 🔥 Toggle password
function togglePassword() {
  const input = document.getElementById("password");
  const eye = document.querySelector(".eye");

  if (input.type === "password") {
    input.type = "text";
    eye.innerText = "Hide";
  } else {
    input.type = "password";
    eye.innerText = "Show";
  }
}

// 🔥 Create user
async function createUser() {

  if (!validateForm()) return;

  const payload = {
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,

    first_name: document.getElementById("first_name").value,
    last_name: document.getElementById("last_name").value,
    mobile_number: document.getElementById("mobile_number").value,
    isd_code: document.getElementById("isd_code").value,

    display_name: document.getElementById("display_name").value,

    country_id: document.getElementById("country").value,
    currency_id: document.getElementById("currency").value,
    language_id: document.getElementById("language").value,
    timezone_id: document.getElementById("timezone").value,
    profession_id: document.getElementById("profession").value,
    date_format_id: document.getElementById("date_format").value,
    currency_format_id: document.getElementById("currency_format").value,

    is_staff: document.getElementById("is_staff")?.checked || false,
    is_active: document.getElementById("is_active")?.checked ?? true,
    is_email_verified: document.getElementById("is_email_verified")?.checked ?? true,
  };

  const token = localStorage.getItem("token");

  try {
    const res = await fetch(BASE_URL + "/create-user", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    console.log("Create response:", data);

    if (res.ok) {
      alert("✅ User Created");
    } else {
      alert(data.detail || data.error || "Error");
    }

  } catch (err) {
    console.error("Create user error:", err);
    alert("Server error ❌");
  }
}
// 🔥 Init
async function init() {
  await loadAll();
  setupCountryISDSync();
  await loadUserDefaults();
}

init();