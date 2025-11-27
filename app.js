const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// STATIC FILES SERVE
app.use(express.static(path.join(__dirname, "public")));

// Dummy user
let users = {
  "2408410100057": {
    studentId: "2408410100057",
    password: "Shivam@123",
    aadhar: "836050061335",
    otp: null,
    otpExpiresAt: null
  }
};

// Generate OTP
function genOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ----------- API ROUTES ---------------

// Login API
app.post("/api/login", (req, res) => {
  const { studentId, password } = req.body;

  const user = users[studentId];
  if (!user)
    return res.status(401).json({ ok: false, message: "Student ID not found" });

  if (user.password === password)
    return res.json({
      ok: true,
      message: "Login successful",
      redirect: "/student_dashboard.html"
    });

  return res.status(401).json({ ok: false, message: "Invalid password" });
});

// Request OTP
app.post("/api/request-reset", (req, res) => {
  const { aadhar } = req.body;

  const user = Object.values(users).find((u) => u.aadhar === aadhar);
  if (!user)
    return res.status(404).json({ ok: false, message: "Aadhar not found" });

  const otp = genOtp();
  user.otp = otp;
  user.otpExpiresAt = Date.now() + 5 * 60 * 1000;

  return res.json({
    ok: true,
    message: "OTP generated (demo only)",
    otp
  });
});

// Verify OTP
app.post("/api/verify-otp", (req, res) => {
  const { aadhar, otp, newPassword } = req.body;

  const user = Object.values(users).find((u) => u.aadhar === aadhar);
  if (!user)
    return res.status(404).json({ ok: false, message: "Aadhar not found" });

  if (!user.otp)
    return res.status(400).json({ ok: false, message: "OTP not requested" });

  if (Date.now() > user.otpExpiresAt)
    return res.status(400).json({ ok: false, message: "OTP expired" });

  if (user.otp !== otp)
    return res.status(400).json({ ok: false, message: "Invalid OTP" });

  user.password = newPassword;
  user.otp = null;
  user.otpExpiresAt = null;

  return res.json({ ok: true, message: "Password updated. Login again." });
});

// --------------------------------------

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
