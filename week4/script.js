// ---------- Default Notices ----------
const defaultNotices = [
    {
        title: "Library hours extended",
        date: "12 October 2026",
        category: "Academic",
        message: "The library will remain open until 9 PM during examination week."
    },
    {
        title: "University announcement",
        date: "15 October 2026",
        category: "Announcement",
        message: "Students are encouraged to check the university bulletin board for the latest campus announcements."
    },
    {
        title: "Enrollment reminder",
        date: "18 October 2026",
        category: "Academic",
        message: "Last day to add or drop subjects is Friday."
    },
    {
        title: "Programming contest",
        date: "20 October 2026",
        category: "Event",
        message: "Sign up at the CCS office by Monday."
    },
    {
        title: "Wi-Fi maintenance",
        date: "22 October 2026",
        category: "Other",
        message: "The campus network is down Sunday morning."
    }
];

// ---------- DOM Elements ----------
const splash = document.getElementById("splash");
const authScreen = document.getElementById("authScreen");
const welcomeView = document.getElementById("welcomeView");
const loginView = document.getElementById("loginView");
const registerView = document.getElementById("registerView");
const app = document.getElementById("app");

const showLoginBtn = document.getElementById("showLoginBtn");
const showRegisterBtn = document.getElementById("showRegisterBtn");
const toRegisterLink = document.getElementById("toRegisterLink");
const toLoginLink = document.getElementById("toLoginLink");

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const registerForm = document.getElementById("registerForm");
const registerError = document.getElementById("registerError");

const userGreeting = document.getElementById("userGreeting");
const logoutBtn = document.getElementById("logoutBtn");
const themeToggle = document.getElementById("themeToggle");

const searchInput = document.getElementById("searchInput");
const noticeList = document.getElementById("noticeList");
const emptyMessage = document.getElementById("emptyMessage");
const noticeForm = document.getElementById("noticeForm");
const formMessage = document.getElementById("formMessage");

// ---------- Storage Keys ----------
const USERS_KEY = "pclu_users";
const SESSION_KEY = "pclu_current_user";
const NOTICES_KEY = "pclu_notices";
const THEME_KEY = "pclu_theme";

// ---------- Splash Screen ----------
window.addEventListener("load", () => {
    setTimeout(() => {
        splash.classList.add("hidden");
    }, 900);
});

// ---------- Theme Toggle ----------
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.textContent = theme === "dark" ? "Light" : "Dark";
}

const savedTheme = localStorage.getItem(THEME_KEY) || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
});

// ---------- Auth View Switching ----------
function showAuthView(view) {
    welcomeView.hidden = view !== "welcome";
    loginView.hidden = view !== "login";
    registerView.hidden = view !== "register";
    loginError.textContent = "";
    registerError.textContent = "";
}

showLoginBtn.addEventListener("click", () => showAuthView("login"));
showRegisterBtn.addEventListener("click", () => showAuthView("register"));
toRegisterLink.addEventListener("click", (e) => {
    e.preventDefault();
    showAuthView("register");
});
toLoginLink.addEventListener("click", (e) => {
    e.preventDefault();
    showAuthView("login");
});

// ---------- Helpers ----------
function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getNotices() {
    const stored = JSON.parse(localStorage.getItem(NOTICES_KEY));
    return stored && stored.length > 0 ? stored : defaultNotices;
}

function saveNotices(notices) {
    localStorage.setItem(NOTICES_KEY, JSON.stringify(notices));
}

function formatDate(dateStr) {
    const date = new Date(dateStr + "T00:00:00");
    if (isNaN(date)) return dateStr;
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// ---------- Render App State ----------
function enterApp(user) {
    authScreen.hidden = true;
    app.hidden = false;
    userGreeting.textContent = `Hello, ${user.name}`;
    document.getElementById("email").value = user.email;
    renderNotices(searchInput.value);
}

function exitApp() {
    localStorage.removeItem(SESSION_KEY);
    app.hidden = true;
    authScreen.hidden = false;
    showAuthView("welcome");
    loginForm.reset();
    registerForm.reset();
}

// ---------- Register ----------
registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    registerError.textContent = "";

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;
    const confirm = document.getElementById("regConfirm").value;

    if (password !== confirm) {
        registerError.textContent = "Passwords do not match.";
        return;
    }

    const users = getUsers();
    if (users.some((u) => u.email === email)) {
        registerError.textContent = "An account with this email already exists.";
        return;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    saveUsers(users);
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    enterApp(newUser);
});

// ---------- Log in ----------
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    loginError.textContent = "";

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const users = getUsers();
    const user = users.find((u) => u.email === email && u.password === password);

    if (!user) {
        loginError.textContent = "Invalid email or password.";
        return;
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    enterApp(user);
});

// ---------- Log out ----------
logoutBtn.addEventListener("click", exitApp);

// ---------- Render & Search Notices ----------
function renderNotices(query = "") {
    const notices = getNotices();
    const q = query.trim().toLowerCase();

    const filtered = notices.filter((n) => {
        if (!q) return true;
        return (
            n.title.toLowerCase().includes(q) ||
            n.category.toLowerCase().includes(q) ||
            n.message.toLowerCase().includes(q) ||
            n.date.toLowerCase().includes(q)
        );
    });

    noticeList.innerHTML = "";

    if (filtered.length === 0) {
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    filtered.forEach((notice) => {
        const article = document.createElement("article");
        article.className = "notice";

        const h3 = document.createElement("h3");
        h3.textContent = notice.title;

        const meta = document.createElement("p");
        meta.className = "meta";
        meta.textContent = notice.date + " ";

        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = notice.category;
        meta.appendChild(tag);

        const msg = document.createElement("p");
        msg.textContent = notice.message;

        article.append(h3, meta, msg);
        noticeList.appendChild(article);
    });
}

searchInput.addEventListener("input", () => {
    renderNotices(searchInput.value);
});

// ---------- Post a Notice ----------
noticeForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const rawDate = document.getElementById("date").value;
    const message = document.getElementById("message").value.trim();

    const newNotice = {
        title,
        category,
        date: formatDate(rawDate),
        message
    };

    const notices = getNotices();
    notices.unshift(newNotice);
    saveNotices(notices);

    noticeForm.reset();
    const currentUser = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (currentUser) {
        document.getElementById("email").value = currentUser.email;
    }

    formMessage.textContent = "Notice posted successfully!";
    renderNotices(searchInput.value);

    setTimeout(() => {
        formMessage.textContent = "";
    }, 3000);
});

// ---------- Initial Session Check ----------
const activeUser = JSON.parse(localStorage.getItem(SESSION_KEY));
if (activeUser) {
    enterApp(activeUser);
} else {
    app.hidden = true;
    authScreen.hidden = false;
    showAuthView("welcome");
}