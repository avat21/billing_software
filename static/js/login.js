document.addEventListener("DOMContentLoaded", function () {
    const loginBtn = document.getElementById("login_submit");

    if (loginBtn) {
        loginBtn.addEventListener("click", function () {
            const username = document.getElementById("username").value;
            const password = document.getElementById("password").value;

            if (!username || !password) {
                alert("Please enter both username and password.");
                return;
            }

            window.database.checkUsernameAndPassword(username, password, (err, result) => {
                if (err) {
                    console.error("DB error:", err);
                    alert("Something went wrong.");
                } else if (result.success) {
                    const userData = {
                        id: result.user.id,
                        name: result.user.username,
                        role: result.user.role
                    };

                    alert("User logged in successfully");

                    localStorage.setItem("user_info", JSON.stringify(userData));
                    window.location.href = "home.html";
                } else {
                    alert("Invalid username or password.");
                }
            });
        });
    } else {
        console.error("Login button not found!");
    }
});
