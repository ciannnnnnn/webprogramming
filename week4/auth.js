const USERS_KEY = "pcluUsers";
const SESSION_KEY = "pcluCurrentUser";

const getUsers = () => {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
};

const saveUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const getCurrentUser = () => {
    try {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
        return null;
    }
};

const setCurrentUser = (user) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
};

const clearCurrentUser = () => {
    localStorage.removeItem(SESSION_KEY);
};

window.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    const authMessage = document.querySelector("#authMessage");

    // 1. Splash page -> redirect to login.html
    if (page === "splash") {
        setTimeout(() => {
            const splash = document.querySelector("#splash");
            if (splash) {
                splash.classList.add("hidden");
            }
            window.location.href = "login.html";
        }, 600);
        return;
    }

    // 2. Register page
    const registerForm = document.querySelector("#registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const name = registerForm.elements.name.value.trim();
            const email = registerForm.elements.email.value.trim().toLowerCase();
            const password = registerForm.elements.password.value;

            if (!name || !email || !password) {
                if (authMessage) authMessage.textContent = "Please fill in all fields.";
                return;
            }

            const users = getUsers();
            const exists = users.some((u) => u.email === email);

            if (exists) {
                if (authMessage) authMessage.textContent = "Email is already registered.";
                return;
            }

            users.push({ name, email, password });
            saveUsers(users);

            if (authMessage) authMessage.textContent = "Registration successful! Redirecting to login...";
            setTimeout(() => {
                window.location.href = "login.html";
            }, 700);
        });
    }

    // 3. Login page
    const loginForm = document.querySelector("#loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const email = loginForm.elements.email.value.trim().toLowerCase();
            const password = loginForm.elements.password.value;

            const users = getUsers();
            const matchedUser = users.find(
                (u) => u.email === email && u.password === password
            );

            if (!matchedUser) {
                if (authMessage) authMessage.textContent = "Invalid email or password.";
                return;
            }

            setCurrentUser({
                name: matchedUser.name,
                email: matchedUser.email,
            });

            window.location.href = "index.html";
        });
    }

    // 4. Notices page (index.html) -> greeting + logout
    if (page === "notices") {
        const currentUser = getCurrentUser();
        const greetingEl = document.querySelector("#userGreeting");
        const logoutBtn = document.querySelector("#logoutBtn");
        const noticeEmailInput = document.querySelector("#email");

        if (!currentUser) {
            window.location.href = "login.html";
            return;
        }

        if (greetingEl) {
            greetingEl.textContent = `Welcome, ${currentUser.name}`;
        }

        if (noticeEmailInput && !noticeEmailInput.value) {
            noticeEmailInput.value = currentUser.email;
        }

        if (logoutBtn) {
            logoutBtn.addEventListener("click", () => {
                clearCurrentUser();
                window.location.href = "login.html";
            });
        }
    }
});