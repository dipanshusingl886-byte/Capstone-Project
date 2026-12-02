let localFallbackOTP = null;
let loginCountdownTimer = null;
let otpExpiryInterval = null;
let resendCooldownInterval = null;
let pendingLoginUser = null;
let usingBackendOtp = false;

window.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const emailParam = params.get("email");
    const isRegistered = params.get("registered") === "true";
    const isLogout = params.get("logout") === "true";
    const banner = document.getElementById("statusBanner");

    if (isRegistered && banner) {
        banner.className = "banner banner-success";
        banner.innerHTML = "✅ <strong>Account created!</strong> Please enter your password to log in.";
        banner.style.display = "block";
    } else if (isLogout && banner) {
        banner.className = "banner banner-info";
        banner.innerHTML = "ℹ️ You have been logged out successfully.";
        banner.style.display = "block";
    }

    if (emailParam) {
        const emailInput = document.getElementById("email");
        if (emailInput) {
            emailInput.value = emailParam;
            const passwordInput = document.getElementById("password");
            if (passwordInput) passwordInput.focus();
        }
    }

    const otpInput = document.getElementById("otp");
    if (otpInput) {
        otpInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") verifyOTP();
        });
    }
});

function handleSignupLink(event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    window.location.href = email
        ? "signup.html?email=" + encodeURIComponent(email)
        : "signup.html";
}

function clearOtpTimers() {
    if (otpExpiryInterval) clearInterval(otpExpiryInterval);
    if (resendCooldownInterval) clearInterval(resendCooldownInterval);
}

function startOtpTimers(expirySeconds = 300) {
    clearOtpTimers();

    const expiryEl = document.getElementById("otpExpiryTimer");
    const resendBtn = document.getElementById("resendOtpBtn");

    let remaining = expirySeconds;
    const renderExpiry = () => {
        if (!expiryEl) return;
        const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
        const secs = String(remaining % 60).padStart(2, "0");
        expiryEl.innerText = remaining > 0 ? `Expires in ${mins}:${secs}` : "OTP Expired";
    };
    renderExpiry();
    otpExpiryInterval = setInterval(() => {
        remaining--;
        renderExpiry();
        if (remaining <= 0) clearInterval(otpExpiryInterval);
    }, 1000);

    if (resendBtn) {
        let cooldown = 30;
        resendBtn.disabled = true;
        resendBtn.innerText = `Resend OTP (${cooldown}s)`;
        resendCooldownInterval = setInterval(() => {
            cooldown--;
            if (cooldown <= 0) {
                clearInterval(resendCooldownInterval);
                resendBtn.disabled = false;
                resendBtn.innerText = "Resend OTP";
            } else {
                resendBtn.innerText = `Resend OTP (${cooldown}s)`;
            }
        }, 1000);
    }
}

function showDeliveryBanner(email, deliveryMode, devOtp) {
    const banner = document.getElementById("otpDeliveryBanner");
    const subtitle = document.getElementById("otpSubtitle");
    if (subtitle) {
        subtitle.innerText = `Enter the 6-digit OTP sent to ${email}`;
    }
    if (!banner) return;

    if (deliveryMode === "smtp") {
        banner.className = "banner banner-success";
        banner.innerHTML = `📩 Real-time OTP emailed to <strong>${email}</strong>. Check your inbox.`;
    } else if (devOtp) {
        banner.className = "banner banner-info";
        banner.innerHTML = `🔐 Stored in MongoDB (SMTP not set). Your OTP is: <strong>${devOtp}</strong>`;
    } else {
        banner.className = "banner banner-info";
        banner.innerHTML = `🔐 Offline Demo OTP for <strong>${email}</strong>: <strong>${localFallbackOTP}</strong>`;
    }
    banner.style.display = "block";
}

async function sendOTP() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");
    const sendBtn = document.getElementById("sendOtpBtn");

    if (email === "" || password === "") {
        message.className = "message error";
        message.innerText = "Please enter email and password.";
        return;
    }

    message.innerText = "";
    pendingLoginUser = null;
    usingBackendOtp = false;

    if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.innerText = "Sending OTP...";
    }

    if (window.location.protocol !== "file:") {
        try {
            const res = await fetch("/api/auth/send-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, purpose: "login" })
            });
            const data = await res.json();

            if (!res.ok) {
                message.className = "message error";
                message.innerText = data.message || "Unable to send OTP.";
                if (sendBtn) {
                    sendBtn.disabled = false;
                    sendBtn.innerText = "Login & Send OTP";
                }
                return;
            }

            usingBackendOtp = true;
            document.getElementById("loginBox").style.display = "none";
            document.getElementById("otpBox").style.display = "block";
            document.getElementById("otp").value = "";
            document.getElementById("otpMessage").innerText = "";
            showDeliveryBanner(email, data.deliveryMode, data.devOtp);
            startOtpTimers(data.expiresInSeconds || 300);

            if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.innerText = "Login & Send OTP";
            }
            return;
        } catch (err) {
            // Backend unreachable, fall back to offline localStorage mode
        }
    }

    const registeredUsers = JSON.parse(localStorage.getItem("rentease_users") || "[]");
    const user = registeredUsers.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (user && user.password !== password) {
        message.className = "message error";
        message.innerText = "Incorrect password. Please try again.";
        if (sendBtn) {
            sendBtn.disabled = false;
            sendBtn.innerText = "Login & Send OTP";
        }
        return;
    }
    if (user) {
        pendingLoginUser = { name: user.name, email: user.email };
    }

    localFallbackOTP = String(Math.floor(100000 + Math.random() * 900000));
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("otpBox").style.display = "block";
    showDeliveryBanner(email, "offline", localFallbackOTP);
    startOtpTimers(300);

    if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.innerText = "Login & Send OTP";
    }
}

async function resendOTP() {
    await sendOTP();
}

async function verifyOTP() {
    const email = document.getElementById("email").value.trim();
    const otp = document.getElementById("otp").value.trim();
    const message = document.getElementById("otpMessage");
    const verifyBtn = document.getElementById("verifyOtpBtn");

    if (!otp || otp.length !== 6) {
        message.className = "message error";
        message.innerText = "Please enter the 6-digit OTP.";
        return;
    }

    if (usingBackendOtp) {
        if (verifyBtn) {
            verifyBtn.disabled = true;
            verifyBtn.innerText = "Verifying...";
        }
        try {
            const res = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp, purpose: "login" })
            });
            const data = await res.json();

            if (!res.ok) {
                message.className = "message error";
                message.innerText = data.message || "Invalid OTP. Please try again.";
                if (verifyBtn) {
                    verifyBtn.disabled = false;
                    verifyBtn.innerText = "Verify OTP";
                }
                return;
            }
            pendingLoginUser = data.user || null;
        } catch (err) {
            message.className = "message error";
            message.innerText = "Network error verifying OTP. Please try again.";
            if (verifyBtn) {
                verifyBtn.disabled = false;
                verifyBtn.innerText = "Verify OTP";
            }
            return;
        }
    } else if (otp !== localFallbackOTP) {
        message.className = "message error";
        message.innerText = "Invalid OTP. Please try again.";
        return;
    }

    clearOtpTimers();
    message.className = "message success";
    message.innerText = "OTP verified successfully!";

    const registeredUsers = JSON.parse(localStorage.getItem("rentease_users") || "[]");
    const localUser = registeredUsers.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    const userName =
        (pendingLoginUser && pendingLoginUser.name) ||
        (localUser && localUser.name) ||
        email.split("@")[0] ||
        "Tenant";

    try {
        localStorage.setItem(
            "rentease_active_user",
            JSON.stringify({ email, name: userName })
        );
        const stored = localStorage.getItem("rentease_user_profile");
        const profile = stored ? JSON.parse(stored) : {};
        profile.email = email;
        profile.fullName = userName;
        localStorage.setItem("rentease_user_profile", JSON.stringify(profile));
    } catch (e) {
        // Ignore storage errors
    }

    setTimeout(() => {
        document.getElementById("otpBox").style.display = "none";
        document.getElementById("successBox").style.display = "block";

        const subtitleEl = document.getElementById("loginSuccessSubtitle");
        if (subtitleEl) {
            subtitleEl.innerHTML = `Welcome back, <strong>${userName}</strong>!`;
        }

        let seconds = 2;
        const countdownEl = document.getElementById("loginCountdown");
        loginCountdownTimer = setInterval(() => {
            seconds--;
            if (countdownEl) countdownEl.innerText = seconds;
            if (seconds <= 0) {
                clearInterval(loginCountdownTimer);
                dashboard();
            }
        }, 1000);
    }, 600);
}

function goBack() {
    clearOtpTimers();
    document.getElementById("otpBox").style.display = "none";
    document.getElementById("loginBox").style.display = "block";
}

function dashboard() {
    if (loginCountdownTimer) clearInterval(loginCountdownTimer);
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");
    window.location.href = redirect ? redirect : "dashboard.html";
}
