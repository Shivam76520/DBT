function initRoleLogin(config) {
    const { role } = config;
    
    const sendOtpBtn = document.getElementById('sendOtp');
    const verifyOtpBtn = document.getElementById('verifyOtp');
    const resendOtpBtn = document.getElementById('resendOtp');
    const otpSection = document.getElementById('otpSection');
    const identifierInput = document.getElementById('identifier');
    const otpInput = document.getElementById('otp');
    const howToGetAccount = document.getElementById('howToGetAccount');
    
    let currentOtpId = null;

    // Set placeholder based on role
    switch(role) {
        case 'volunteer':
            identifierInput.placeholder = 'Enter Aadhaar Number';
            break;
        case 'teacher':
            identifierInput.placeholder = 'e.g. TCHR-001';
            break;
        case 'official':
            identifierInput.placeholder = 'Enter official ID or email';
            break;
    }

    // Send OTP
    sendOtpBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const identifier = identifierInput.value.trim();
        
        if (!identifier) {
            alert('Please enter your identifier');
            return;
        }

        sendOtpBtn.textContent = 'Sending...';
        sendOtpBtn.disabled = true;

        try {
            const response = await fetch('http://localhost:5000/api/auth/request-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    identifier,
                    role
                })
            });

            const result = await response.json();

            if (result.success) {
                currentOtpId = result.otpId;
                otpSection.style.display = 'block';
                alert(result.message); // Show demo OTP
            } else {
                alert('Error: ' + result.error);
            }

        } catch (error) {
            console.error('OTP request error:', error);
            alert('Network error. Please try again.');
        } finally {
            sendOtpBtn.textContent = 'Send OTP';
            sendOtpBtn.disabled = false;
        }
    });

    // Verify OTP
    verifyOtpBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const otp = otpInput.value.trim();

        if (!otp || !currentOtpId) {
            alert('Please enter OTP');
            return;
        }

        verifyOtpBtn.textContent = 'Verifying...';
        verifyOtpBtn.disabled = true;

        try {
            const response = await fetch('http://localhost:5000/api/auth/verify-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    otpId: currentOtpId,
                    otp,
                    role
                })
            });

            const result = await response.json();

            if (result.success) {
                alert('Login successful! Redirecting...');
                
                // Store token and user data
                localStorage.setItem('authToken', result.token);
                localStorage.setItem('userRole', role);
                localStorage.setItem('userId', result.user.id);
                localStorage.setItem('userName', result.user.name);
                
                // Redirect to dashboard
                setTimeout(() => {
                    switch(role) {
                        case 'parent':
                            window.location.href = 'parent_dashboard.html';
                            break;
                        case 'teacher':
                            window.location.href = 'teacher_dashboard.html';
                            break;
                        case 'official':
                            window.location.href = 'beo_dashboard.html';
                            break;
                        case 'volunteer':
                            window.location.href = 'citizen_dashboard.html';
                            break;
                    }
                }, 1000);

            } else {
                alert('Error: ' + result.error);
            }

        } catch (error) {
            console.error('OTP verification error:', error);
            alert('Network error. Please try again.');
        } finally {
            verifyOtpBtn.textContent = 'Verify OTP';
            verifyOtpBtn.disabled = false;
        }
    });

    // Resend OTP
    resendOtpBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const identifier = identifierInput.value.trim();
        
        if (!identifier) {
            alert('Please enter your identifier first');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/auth/request-otp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    identifier,
                    role
                })
            });

            const result = await response.json();

            if (result.success) {
                currentOtpId = result.otpId;
                alert(result.message); // Show demo OTP
            } else {
                alert('Error: ' + result.error);
            }

        } catch (error) {
            console.error('Resend OTP error:', error);
            alert('Network error. Please try again.');
        }
    });

    // How to get account
    howToGetAccount.addEventListener('click', (e) => {
        e.preventDefault();
        
        let message = '';
        switch(role) {
            case 'volunteer':
                message = '👤 How to get Volunteer account?\n\nVisit your local government office with your Aadhaar card to register as a volunteer.';
                break;
            case 'teacher':
                message = '👤 How to get Teacher account?\n\nContact your school administration to get your Teacher ID and mobile registered.';
                break;
            case 'official':
                message = '👤 How to get Official account?\n\nOfficial accounts are created by system administrators. Contact your department head.';
                break;
        }
        
        alert(message);
    });
}