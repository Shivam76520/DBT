function initRoleLogin(opts){
  const role = opts.role || 'guest';
  
  // ✅ PORT 4002 SET KAREIN - Backend jis port pe hai wahi
  const BACKEND_PORT = 4002;
  const backendFallback = `http://127.0.0.1:${BACKEND_PORT}`;
  const frontendOrigin = window.location.origin;
  
  // Determine API base URL
  const apiBaseUrl = (frontendOrigin.includes(':3000') || frontendOrigin.includes(':4000') || frontendOrigin.includes(':5500')) 
    ? backendFallback 
    : frontendOrigin;
  
  console.log('🔧 Backend URL:', apiBaseUrl);
  
  // ✅ ADD MISSING FUNCTION FIRST
  function showFPMessage(message, type) {
    const messageDiv = document.getElementById('fpMessage');
    if (messageDiv) {
      messageDiv.textContent = message;
      messageDiv.style.display = 'block';
      messageDiv.style.background = type === 'success' ? '#d4edda' : '#f8d7da';
      messageDiv.style.color = type === 'success' ? '#155724' : '#721c24';
      messageDiv.style.border = type === 'success' ? '1px solid #c3e6cb' : '1px solid #f5c6cb';
    }
  }

  // Student-specific form handler
  const studentForm = document.getElementById('studentLoginForm');
  if(studentForm){
    studentForm.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const studentId = document.getElementById('studentId').value.trim();
      const password = document.getElementById('password').value;
      
      if(!studentId || !password) {
        alert('Please enter both College ID and Password');
        return;
      }
      
      const submitBtn = studentForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      
      try{
        // Loading state
        submitBtn.textContent = 'Signing in...';
        submitBtn.disabled = true;
        
        console.log('🔄 Login attempt to:', `${apiBaseUrl}/api/auth/login`);
        
        const res = await fetch(`${apiBaseUrl}/api/auth/login`, { 
          method:'POST', 
          headers:{'content-type':'application/json'}, 
          body: JSON.stringify({ collegeId: studentId, password })
        });
        
        console.log('📡 Response status:', res.status);
        
        if (!res.ok) {
          const errorText = await res.text();
          console.error('❌ Server error:', errorText);
          alert('Login failed: ' + (errorText || 'Invalid credentials'));
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          return;
        }
        
        let j;
        try {
          j = await res.json();
        } catch(parseErr){
          console.error('❌ JSON parse error:', parseErr);
          alert('Server response error. Please try again.');
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          return;
        }
        
        if(!j.success) {
          alert(j.error || 'Login failed');
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          return;
        }
        
        // Save token and student info
        localStorage.setItem('token', j.token);
        localStorage.setItem('studentName', j.student?.name || 'Student');
        localStorage.setItem('studentId', studentId);
        localStorage.setItem('collegeId', studentId);

        console.log('💾 Saved to localStorage:', {
          token: j.token,
          studentName: j.student?.name,
          studentId: studentId
        });

        // Show success and redirect after brief delay
        alert('✅ Login successful! Welcome ' + (j.student?.name || 'Student') + '!');

        // Choose redirect target
        let redirectUrl;
        if (frontendOrigin.includes(':3000')) {
          redirectUrl = frontendOrigin + '/student_dashboard.html';
        } else {
          redirectUrl = apiBaseUrl + '/student_dashboard.html';
        }
        
        console.log('🎯 Redirecting to:', redirectUrl);
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 1000);
        
      }catch(err){ 
        console.error('❌ Login error:', err);
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        alert('🚫 Network Error!\n\nBackend URL: ' + apiBaseUrl + '\nError: ' + err.message + '\n\nPlease ensure backend is running on port ' + BACKEND_PORT); 
      }
    });
    
    // Forgot password - SIMPLE VERSION
    const fp = document.getElementById('forgotPassword');
    if(fp) fp.addEventListener('click', (e)=>{ 
      e.preventDefault(); 
      alert('📧 Forgot Password?\n\nPlease contact your school admin to reset your password.\n\nDemo: Use College ID: 2408410100057, Password: 97929048');
    });
    
    // How to get account - SIMPLE VERSION
    const how = document.getElementById('howToGetAccount');
    if(how) how.addEventListener('click', (e)=>{ 
      e.preventDefault(); 
      alert('👤 How to get account?\n\nVisit your school administration office with your Aadhaar card to create your student account.'); 
    });
    
    // Demo credentials auto-fill
    document.getElementById('studentId').value = '2408410100057';
    document.getElementById('password').value = '97929048';
    
    return;
  }

  // ... rest of the code for OTP forms remains same
}

// ✅ SIMPLIFIED Forgot Password Modal Function
function showForgotPasswordModal(apiBaseUrl) {
  alert('🔒 Password Reset\n\nFor security reasons, please contact your school administrator to reset your password.\n\nYou can also use the demo credentials:\nCollege ID: 2408410100057\nPassword: 97929048');
}

// ✅ SIMPLIFIED Forgot Password Functions
async function verifyForgotPassword(apiBaseUrl) {
  alert('📧 OTP Feature\n\nThis feature is under development. Please contact your school admin for password reset.');
}

async function resetPassword(apiBaseUrl) {
  alert('🔄 Reset Feature\n\nThis feature is under development. Please contact your school admin for password reset.');
}

// ✅ Modal Utility Functions
function closeModal() {
  const modal = document.getElementById('forgotPasswordModal');
  if (modal) modal.remove();
}

// ✅ Make function available globally
window.initRoleLogin = initRoleLogin;
window.showForgotPasswordModal = showForgotPasswordModal;
window.verifyForgotPassword = verifyForgotPassword;
window.resetPassword = resetPassword;
window.closeModal = closeModal;

// ✅ Add missing showFPMessage function globally
window.showFPMessage = function(message, type) {
  const messageDiv = document.getElementById('fpMessage');
  if (messageDiv) {
    messageDiv.textContent = message;
    messageDiv.style.display = 'block';
    messageDiv.style.background = type === 'success' ? '#d4edda' : '#f8d7da';
    messageDiv.style.color = type === 'success' ? '#155724' : '#721c24';
    messageDiv.style.border = type === 'success' ? '1px solid #c3e6cb' : '1px solid #f5c6cb';
  }
};