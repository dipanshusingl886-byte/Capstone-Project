let generatedOTP;
let loginCountdownTimer;
let pendingLoginUser = null;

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
});

function handleSignupLink(event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    if (email) {
        window.location.href = "signup.html?email=" + encodeURIComponent(email);
    } else {
        window.location.href = "signup.html";
    }
}

async function sendOTP() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");

    if (email === "" || password === "") {
        message.className = "message error";
        message.innerText = "Please enter email and password.";
        return;
    }

    pendingLoginUser = null;

    // Try backend API login first when running via Express server
    if (window.location.protocol !== "file:") {
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (res.ok && data.user) {
                pendingLoginUser = data.user;
            } else if (res.status === 401) {
                message.className = "message error";
                message.innerText = data.message || "Incorrect email or password.";
                return;
            }
        } catch (err) {
            // Backend unreachable, fall back to localStorage validation
        }
    }

    if (!pendingLoginUser) {
        const registeredUsers = JSON.parse(localStorage.getItem("rentease_users") || "[]");
        const user = registeredUsers.find(
            (u) => u.email.toLowerCase() === email.toLowerCase()
        );

        if (user) {
            if (user.password !== password) {
                message.className = "message error";
                message.innerText = "Incorrect password. Please try again.";
                return;
            }
            pendingLoginUser = { name: user.name, email: user.email };
        }
    }

    message.innerText = "";

    generatedOTP = Math.floor(100000 + Math.random() * 900000);
    console.log("Your Demo OTP is:", generatedOTP);

    document.getElementById("loginBox").style.display = "none";
    document.getElementById("otpBox").style.display = "block";

    alert("Your Demo OTP is: " + generatedOTP);
}

function verifyOTP() {
    const otp = document.getElementById("otp").value.trim();
    const message = document.getElementById("otpMessage");

    if (otp == generatedOTP) {
        message.className = "message success";
        message.innerText = "OTP verified successfully!";

        const email = document.getElementById("email").value.trim();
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
        }, 800);
    } else {
        message.className = "message error";
        message.innerText = "Invalid OTP. Please try again.";
    }
}

function goBack() {
    document.getElementById("otpBox").style.display = "none";
    document.getElementById("loginBox").style.display = "block";
}

function dashboard() {
    if (loginCountdownTimer) clearInterval(loginCountdownTimer);
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");
    window.location.href = redirect ? redirect : "dashboard.html";
}
