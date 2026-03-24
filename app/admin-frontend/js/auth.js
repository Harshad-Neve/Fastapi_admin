// ✅ BASE URL (safe global)
window.BASE_URL = window.BASE_URL || "https://127.0.0.1:8001/api";

// 🔐 LOGIN
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch(BASE_URL + "/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    console.log("Response:", data);

    if (res.ok && data.access_token) {
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);

      // 🔥 Role-based redirect
      if (data.role === "SUPERADMIN") {
        window.location.href = "/static/create-admin.html";
      } else {
        window.location.href = "/static/create-user.html";
      }

    } else {
      alert(data.detail || "Login Failed ❌");
    }

  } catch (err) {
    console.error("Login error:", err);
    alert("Server error ❌");
  }
}


// 🔐 CHECK AUTH (route protection)
function checkAuth(requiredRole = null) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    window.location.href = "/static/index.html";
    return;
  }

  if (requiredRole && role !== requiredRole) {
    alert("Unauthorized ❌");
    window.location.href = "/static/index.html";
  }
}


// 🔐 LOGOUT
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.href = "/static/index.html";
}


// 🔐 GET TOKEN (reuse in APIs)
function getToken() {
  return localStorage.getItem("token");
}


// ✅ MAKE GLOBAL (IMPORTANT)
window.login = login;
window.logout = logout;
window.checkAuth = checkAuth;
window.getToken = getToken;