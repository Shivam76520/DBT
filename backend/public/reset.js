// Send OTP - Corrected
document.getElementById("sendOtpBtn").addEventListener("click", async () => {
  const collegeId = document.getElementById("collegeId").value;
  const aadhar = document.getElementById("aadhar").value;

  const res = await fetch("/api/forgot-password/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collegeId, aadhaarNumber: aadhar }),
  });

  const data = await res.json();

  if (data.success) {
    alert("OTP sent to registered mobile number");
    document.getElementById("otpBox").style.display = "block";
  } else {
    alert(data.error);
  }
});

// Reset Password - Corrected
document.getElementById("resetBtn").addEventListener("click", async () => {
  const collegeId = document.getElementById("collegeId").value;
  const otp = document.getElementById("otp").value;
  const newPassword = document.getElementById("newPassword").value;

  const res = await fetch("/api/forgot-password/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collegeId, otp, newPassword }),
  });

  const data = await res.json();

  if (data.success) {
    alert("Password Updated! Login again.");
    window.location.href = "student_login.html";
  } else {
    alert(data.error);
  }
});