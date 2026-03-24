const BASE_URL = "http://127.0.0.1:8001/api";

function getToken() {
  return localStorage.getItem("token");
}

// Redirect if not logged in
if (!getToken()) {
  window.location.href = "index.html";
}

// Show role
document.getElementById("role").innerText =
  "Role: " + localStorage.getItem("role");

// Logout
function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}

// Call protected API
async function callProtected() {
  const res = await fetch(BASE_URL + "/dashboard", {
    headers: {
      "Authorization": "Bearer " + getToken()
    }
  });

  const data = await res.json();
  alert(JSON.stringify(data));
}