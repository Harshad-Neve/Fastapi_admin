var BASE_URL = BASE_URL || "https://127.0.0.1:8001/api";

// 🔥 Toggle password
function toggleAdminPassword() {
  const input = document.getElementById("admin_password");
  input.type = input.type === "password" ? "text" : "password";
}

// 🔥 Validation
function validateAdmin() {
  let valid = true;

  function setError(id, msg) {
    document.getElementById("error_" + id).innerText = msg;
    if (msg) valid = false;
  }

  setError("admin_email", document.getElementById("admin_email").value ? "" : "Email required");
  setError("admin_password", document.getElementById("admin_password").value ? "" : "Password required");
  setError("admin_role", document.getElementById("admin_role").value ? "" : "Role required");

  return valid;
}
async function createAdmin() {
  const payload = {
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    role: document.getElementById("role").value
  };

  try {
    const res = await fetch(BASE_URL + "/create-admin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (res.ok) {
      alert("✅ Admin Created");
    } else {
      alert(data.error || "Error");
    }

  } catch (err) {
    console.error(err);
  }
}