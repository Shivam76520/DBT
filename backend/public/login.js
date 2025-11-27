document.getElementById("studentLoginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const collegeId = document.getElementById("studentId").value; // variable name change
  const password = document.getElementById("password").value;

  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collegeId, password }), // collegeId भेजें
  });

  const data = await res.json();

  // Backend response structure के according update
  if (data.success) {
    localStorage.setItem('token', data.token); // Token store करें
    alert("Login Successful");
    window.location.href = "/student_dashboard.html"; // Redirect manually
  } else {
    alert(data.error); // Error message
  }
});