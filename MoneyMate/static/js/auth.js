
// REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("message");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            message.style.color = "red";
            return;
        }

        try {
            const response = await fetch("/api/register/", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const data = await response.json();

            if (response.ok) {
                message.textContent = "Account created successfully! Redirecting to login...";
                message.style.color = "green";

                setTimeout(() => {
                    window.location.href = "/login/";
                }, 1500);
            } else {
                message.textContent = data.message || data.error || "Registration failed.";
                message.style.color = "red";
            }

        } catch (error) {
            message.textContent = "Something went wrong. Please try again.";
            message.style.color = "red";
        }
    });
}


// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("message");

        try {
            const response = await fetch("/api/login/", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const data = await response.json();

            if (response.ok) {
                message.textContent = "Login successful! Redirecting...";
                message.style.color = "green";

                setTimeout(() => {
                    window.location.href = "/dashboard/";
                }, 1000);
            } else {
                message.textContent = data.message || data.error || "Invalid username or password.";
                message.style.color = "red";
            }

        } catch (error) {
            message.textContent = "Something went wrong. Please try again.";
            message.style.color = "red";
        }
    });
}
