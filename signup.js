let generatedOTP;
let countdownTimer;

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
});

function handleLoginLink(event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    if (email) {
        window.location.href = "signin.html?email=" + encodeURIComponent(email);
    } else {
        window.location.href = "signin.html";
    }
}

function sendOTP() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("signupMessage");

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

    const existingUsers = JSON.parse(localStorage.getItem("rentease_users") || "[]");
    const exists = existingUsers.some(
        (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
        message.className = "message error";
        message.innerHTML = `Account already exists. <a href="signin.html?email=${encodeURIComponent(email)}" class="inline-auth-link">Log in here →</a>`;
        return;
    }

    generatedOTP = Math.floor(100000 + Math.random() * 900000);
    console.log("Your Demo OTP is:", generatedOTP);

    document.getElementById("signupBox").style.display = "none";
    document.getElementById("otpBox").style.display = "block";

    alert("Your Demo OTP is: " + generatedOTP);
}

async function verifyOTP() {
    const otp = document.getElementById("otp").value.trim();
    const message = document.getElementById("otpMessage");

    if (otp != generatedOTP) {
        message.className = "message error";
        message.innerText = "Invalid OTP. Please try again.";
        return;
    }

    message.className = "message success";
    message.innerText = "OTP verified! Creating account...";

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // Persist to backend API when running via Express server
    if (window.location.protocol !== "file:") {
        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });
            if (res.status === 409) {
                const data = await res.json();
                message.className = "message error";
                message.innerText = data.message || "Account already exists.";
                return;
            }
        } catch (err) {
            // Fallback to localStorage below
        }
    }

    // Save locally as well for offline/static compatibility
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
    }, 800);
}

function redirectToLogin() {
    if (countdownTimer) clearInterval(countdownTimer);
    const email = document.getElementById("email").value.trim();
    window.location.href = "signin.html?registered=true&email=" + encodeURIComponent(email);
}

function goBack() {
    document.getElementById("otpBox").style.display = "none";
    document.getElementById("signupBox").style.display = "block";
}

function dashboard() {
    if (countdownTimer) clearInterval(countdownTimer);
    window.location.href = "dashboard.html";
}
