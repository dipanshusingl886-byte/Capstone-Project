let localFallbackOTP = null;
let countdownTimer = null;
let otpExpiryInterval = null;
let resendCooldownInterval = null;
let usingBackendOtp = false;

window.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const emailParam = params.get("email");
    if (emailParam) {
        const emailInput = document.getElementById("email");
        if (emailInput) {
            emailInput.value = emailParam;
            const nameInput = document.getElementById("name");
            if (nameInput) nameInput.focus();
        }
    }

    const otpInput = document.getElementById("otp");
    if (otpInput) {
        otpInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") verifyOTP();
        });
    }
});

function handleLoginLink(event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    window.location.href = email
        ? "signin.html?email=" + encodeURIComponent(email)
        : "signin.html";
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
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("signupMessage");
    const sendBtn = document.getElementById("sendOtpBtn");

    if (name === "" || email === "" || password === "" || confirmPassword === "") {
        message.className = "message error";
        message.innerText = "Please fill in all fields.";
        return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
        message.className = "message error";
        message.innerText = "Please enter a valid email address.";
        return;
    }

    if (password.length < 6) {
        message.className = "message error";
        message.innerText = "Password must be at least 6 characters.";
        return;
    }

    if (password !== confirmPassword) {
        message.className = "message error";
        message.innerText = "Passwords do not match.";
        return;
    }

    message.innerText = "";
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
                body: JSON.stringify({ name, email, password, purpose: "signup" })
            });
            const data = await res.json();

            if (!res.ok) {
                message.className = "message error";
                if (res.status === 409) {
                    message.innerHTML = `Account already exists. <a href="signin.html?email=${encodeURIComponent(email)}" class="inline-auth-link">Log in here →</a>`;
                } else {
                    message.innerText = data.message || "Unable to send OTP.";
                }
                if (sendBtn) {
                    sendBtn.disabled = false;
                    sendBtn.innerText = "Sign Up & Send OTP";
                }
                return;
            }

            usingBackendOtp = true;
            document.getElementById("signupBox").style.display = "none";
            document.getElementById("otpBox").style.display = "block";
            document.getElementById("otp").value = "";
            document.getElementById("otpMessage").innerText = "";
            showDeliveryBanner(email, data.deliveryMode, data.devOtp);
            startOtpTimers(data.expiresInSeconds || 300);

            if (sendBtn) {
                sendBtn.disabled = false;
                sendBtn.innerText = "Sign Up & Send OTP";
            }
            return;
        } catch (err) {
            // Backend unreachable, fall back to offline localStorage mode
        }
    }

    const existingUsers = JSON.parse(localStorage.getItem("rentease_users") || "[]");
    const exists = existingUsers.some(
        (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
        message.className = "message error";
        message.innerHTML = `Account already exists. <a href="signin.html?email=${encodeURIComponent(email)}" class="inline-auth-link">Log in here →</a>`;
        if (sendBtn) {
            sendBtn.disabled = false;
            sendBtn.innerText = "Sign Up & Send OTP";
        }
        return;
    }

    localFallbackOTP = String(Math.floor(100000 + Math.random() * 900000));
    document.getElementById("signupBox").style.display = "none";
    document.getElementById("otpBox").style.display = "block";
    showDeliveryBanner(email, "offline", localFallbackOTP);
    startOtpTimers(300);

    if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.innerText = "Sign Up & Send OTP";
    }
}

async function resendOTP() {
    await sendOTP();
}

async function verifyOTP() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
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
                body: JSON.stringify({ name, email, password, otp, purpose: "signup" })
            });
            const data = await res.json();

            if (!res.ok) {
                message.className = "message error";
                message.innerText = data.message || "Invalid OTP. Please try again.";
                if (verifyBtn) {
                    verifyBtn.disabled = false;
                    verifyBtn.innerText = "Verify & Create Account";
                }
                return;
            }
        } catch (err) {
            message.className = "message error";
            message.innerText = "Network error verifying OTP. Please try again.";
            if (verifyBtn) {
                verifyBtn.disabled = false;
                verifyBtn.innerText = "Verify & Create Account";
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
    message.innerText = "OTP verified! Creating account...";

    // Sync local profile & active session for navbar/dashboard
    const users = JSON.parse(localStorage.getItem("rentease_users") || "[]");
    const userIdx = users.findIndex(
        (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    const newUser = { name, email, password, registeredAt: new Date().toISOString() };
    if (userIdx >= 0) users[userIdx] = newUser;
    else users.push(newUser);
    localStorage.setItem("rentease_users", JSON.stringify(users));

    const profile = { fullName: name, email, role: "Tenant" };
    localStorage.setItem("rentease_user_profile", JSON.stringify(profile));
    localStorage.setItem("rentease_active_user", JSON.stringify({ name, email }));

    setTimeout(() => {
        document.getElementById("otpBox").style.display = "none";
        document.getElementById("successBox").style.display = "block";
        document.getElementById("signupSuccessSubtitle").innerHTML =
            `Welcome to RentEase, <strong>${name}</strong>! Your account is created.`;

        let seconds = 3;
        const countdownEl = document.getElementById("signupCountdown");
        countdownTimer = setInterval(() => {
            seconds--;
            if (countdownEl) countdownEl.innerText = seconds;
            if (seconds <= 0) {
                clearInterval(countdownTimer);
                redirectToLogin();
            }
        }, 1000);
    }, 600);
}

function redirectToLogin() {
    if (countdownTimer) clearInterval(countdownTimer);
    const email = document.getElementById("email").value.trim();
    window.location.href = "signin.html?registered=true&email=" + encodeURIComponent(email);
}

function goBack() {
    clearOtpTimers();
    document.getElementById("otpBox").style.display = "none";
    document.getElementById("signupBox").style.display = "block";
}

function dashboard() {
    if (countdownTimer) clearInterval(countdownTimer);
    window.location.href = "dashboard.html";
}
