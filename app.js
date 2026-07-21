const DEFAULT_MOODLE_URL = "https://bereket712-com.moodlecloud.com/webservice/rest/server.php";
const DEFAULT_TOKEN = "ba088ad286b72f2b024ea64343f10a10";
const DATA_STORAGE_KEY = "lmsWebData";
const CONFIG_STORAGE_KEY = "lmsWebConfig";

const defaultData = {
    users: [
        { id: 1, name: "Alice Johnson", email: "alice@training.local", role: "learner" },
        { id: 2, name: "Moses Carter", email: "moses@training.local", role: "trainer" },
        { id: 3, name: "Dawit Bekele", email: "dawit@training.local", role: "admin" }
    ],
    courses: [
        { id: 1, fullname: "Introduction to LMS Administration", shortname: "LMS-101", categoryname: "Training" },
        { id: 2, fullname: "Employee Onboarding Essentials", shortname: "ONB-201", categoryname: "Human Resources" },
        { id: 3, fullname: "Technical Skills Bootcamp", shortname: "TECH-301", categoryname: "IT" }
    ],
    materials: [
        { id: 1, courseId: 1, title: "LMS Admin Guide", type: "PDF" },
        { id: 2, courseId: 2, title: "Onboarding Workbook", type: "Document" },
        { id: 3, courseId: 3, title: "Bootcamp Introduction Video", type: "Video" }
    ],
    teachingSessions: [
        { id: 1, courseId: 1, topic: "Portal Setup", note: "Configure the LMS landing page" },
        { id: 2, courseId: 2, topic: "Orientation", note: "Explain onboarding workflow" }
    ],
    selectedCourseId: 1
};

const demoProgress = [
    { title: "LMS Basics", percent: 92 },
    { title: "Onboarding Tracking", percent: 78 },
    { title: "Technical Skills", percent: 84 }
];

const demoSchedule = [
    { title: "Orientation Session", time: "09:00 AM - 10:30 AM" },
    { title: "Trainer Feedback Lab", time: "01:00 PM - 02:00 PM" },
    { title: "Assessment Review", time: "03:30 PM - 04:15 PM" }
];

const demoAdminActions = [
    { title: "Add new course", note: "Create a training module" },
    { title: "Assign trainer", note: "Manage roster" },
    { title: "Review progress", note: "Check learner completion" }
];

const state = {
    name: "",
    role: "learner",
    config: loadSavedConfig(),
    data: loadSavedData()
};

function loadSavedConfig() {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) {
        return {
            moodleUrl: DEFAULT_MOODLE_URL,
            token: DEFAULT_TOKEN
        };
    }

    try {
        const parsed = JSON.parse(raw);
        return {
            moodleUrl: parsed.moodleUrl || DEFAULT_MOODLE_URL,
            token: parsed.token || DEFAULT_TOKEN
        };
    } catch {
        return {
            moodleUrl: DEFAULT_MOODLE_URL,
            token: DEFAULT_TOKEN
        };
    }
}

function saveConfig() {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(state.config));
}

function loadSavedData() {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) {
        return JSON.parse(JSON.stringify(defaultData));
    }

    try {
        return JSON.parse(raw);
    } catch {
        return JSON.parse(JSON.stringify(defaultData));
    }
}

function saveState() {
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(state.data));
}

function setWelcomeMessage(name, role) {
    const welcomeText = document.getElementById("welcomeText");
    if (!name) {
        welcomeText.textContent = "Please sign in to access your training dashboard.";
        return;
    }

    const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
    welcomeText.textContent = `Welcome ${name} — you are signed in as ${roleLabel}.`;
}

function renderProgress(items) {
    const progressList = document.getElementById("progress");
    progressList.innerHTML = "";

    items.forEach((entry) => {
        const li = document.createElement("li");
        li.className = "progress-item";

        const left = document.createElement("div");
        left.innerHTML = `<strong>${entry.title}</strong><br /><small>Current training progress</small>
            <div class="progress-bar"><span style="width:${entry.percent}%"></span></div>`;

        const right = document.createElement("div");
        right.innerHTML = `<span class="badge">${entry.percent}%</span>`;

        li.appendChild(left);
        li.appendChild(right);
        progressList.appendChild(li);
    });
}

function renderSchedule(items) {
    const scheduleList = document.getElementById("schedule");
    scheduleList.innerHTML = "";

    items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "schedule-item";

        const left = document.createElement("div");
        left.innerHTML = `<strong>${item.title}</strong><br /><small>${item.time}</small>`;

        const right = document.createElement("div");
        right.innerHTML = '<span class="badge">Live</span>';

        li.appendChild(left);
        li.appendChild(right);
        scheduleList.appendChild(li);
    });
}

function renderAdminActions(items) {
    const adminPanel = document.getElementById("adminPanel");
    const adminList = document.getElementById("adminActions");
    adminList.innerHTML = "";

    if (state.role !== "admin") {
        adminPanel.style.display = "none";
        return;
    }

    items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "admin-item";

        const left = document.createElement("div");
        left.innerHTML = `<strong>${item.title}</strong><br /><small>${item.note}</small>`;

        const right = document.createElement("div");
        right.innerHTML = '<span class="badge">Manage</span>';

        li.appendChild(left);
        li.appendChild(right);
        adminList.appendChild(li);
    });

    adminPanel.style.display = "block";
}

function renderCourseDetails(course) {
    const courseDetails = document.getElementById("courseDetails");
    const materialList = document.getElementById("materialList");
    courseDetails.innerHTML = "";
    materialList.innerHTML = "";

    if (!course) {
        courseDetails.innerHTML = '<li class="detail-item"><div><strong>Select a course</strong><br /><small>Choose a training item to view details.</small></div></li>';
        return;
    }

    const materials = state.data.materials.filter((material) => material.courseId === course.id);
    const li = document.createElement("li");
    li.className = "detail-item";

    const left = document.createElement("div");
    left.innerHTML = `<strong>${course.fullname}</strong><br /><small>${course.categoryname || "Training Course"}</small><br /><small>Code: ${course.shortname || "COURSE"}</small>`;

    const right = document.createElement("div");
    right.innerHTML = '<span class="badge">Open</span>';

    li.appendChild(left);
    li.appendChild(right);
    courseDetails.appendChild(li);

    materials.forEach((material) => {
        const item = document.createElement("li");
        item.className = "material-item";

        const itemLeft = document.createElement("div");
        itemLeft.innerHTML = `<strong>${material.title}</strong><br /><small>${material.type}</small>`;

        const itemRight = document.createElement("div");
        itemRight.innerHTML = '<span class="badge">Ready</span>';

        item.appendChild(itemLeft);
        item.appendChild(itemRight);
        materialList.appendChild(item);
    });
}

function renderUserRoster() {
    const rosterList = document.getElementById("userRoster");
    rosterList.innerHTML = "";

    state.data.users.forEach((user) => {
        const li = document.createElement("li");
        li.className = "roster-item";

        const left = document.createElement("div");
        left.innerHTML = `<strong>${user.name}</strong><br /><small>${user.email}</small>`;

        const right = document.createElement("div");
        right.innerHTML = `<span class="badge">${user.role}</span>`;

        li.appendChild(left);
        li.appendChild(right);
        rosterList.appendChild(li);
    });
}

function renderCourseRoster() {
    const courseRoster = document.getElementById("courseRoster");
    courseRoster.innerHTML = "";

    state.data.courses.forEach((course) => {
        const li = document.createElement("li");
        li.className = "roster-item";

        const left = document.createElement("div");
        left.innerHTML = `<strong>${course.fullname}</strong><br /><small>${course.shortname}</small>`;

        const right = document.createElement("div");
        right.innerHTML = `<span class="badge">${course.categoryname}</span>`;

        li.appendChild(left);
        li.appendChild(right);
        courseRoster.appendChild(li);
    });
}

function renderTeachingSessions() {
    const teachingList = document.getElementById("teachingSessions");
    teachingList.innerHTML = "";

    state.data.teachingSessions.forEach((session) => {
        const course = state.data.courses.find((entry) => entry.id === session.courseId);
        const li = document.createElement("li");
        li.className = "teaching-item";

        const left = document.createElement("div");
        left.innerHTML = `<strong>${session.topic}</strong><br /><small>${course ? course.fullname : "Training course"}</small><br /><small>${session.note}</small>`;

        const right = document.createElement("div");
        right.innerHTML = '<span class="badge">Teaching</span>';

        li.appendChild(left);
        li.appendChild(right);
        teachingList.appendChild(li);
    });
}

function populateCourseSelects() {
    const materialCourse = document.getElementById("materialCourse");
    const teachingCourse = document.getElementById("teachingCourse");

    materialCourse.innerHTML = "";
    teachingCourse.innerHTML = "";

    state.data.courses.forEach((course) => {
        const optionA = document.createElement("option");
        optionA.value = course.id;
        optionA.textContent = course.fullname;
        materialCourse.appendChild(optionA);

        const optionB = document.createElement("option");
        optionB.value = course.id;
        optionB.textContent = course.fullname;
        teachingCourse.appendChild(optionB);
    });
}

function updateDashboard(courses, isLive = false) {
    const courseCount = document.getElementById("courseCount");
    const learnerCount = document.getElementById("learnerCount");
    const completionRate = document.getElementById("completionRate");
    const courseList = document.getElementById("courses");
    const statusText = document.getElementById("statusText");

    courseCount.textContent = courses.length;
    learnerCount.textContent = Math.max(12, courses.length * 7);
    completionRate.textContent = `${Math.min(98, 62 + courses.length * 8)}%`;

    courseList.innerHTML = "";

    courses.forEach((course) => {
        const li = document.createElement("li");
        li.className = "course-item";
        li.addEventListener("click", () => {
            state.data.selectedCourseId = course.id;
            saveState();
            renderCourseDetails(course);
            populateCourseSelects();
        });

        const left = document.createElement("div");
        left.innerHTML = `<strong>${course.fullname}</strong><br /><small>${course.categoryname || "Training Course"}</small>`;

        const right = document.createElement("div");
        right.innerHTML = `<span class="badge">${course.shortname || "COURSE"}</span>`;

        li.appendChild(left);
        li.appendChild(right);
        courseList.appendChild(li);
    });

    const selectedCourse = courses.find((course) => course.id === state.data.selectedCourseId) || courses[0] || null;
    renderCourseDetails(selectedCourse);
    statusText.textContent = isLive
        ? "Connected to the Moodle LMS backend for course discovery."
        : "Demo data is loaded. Configure a valid Moodle token to connect to the live backend.";
    renderProgress(demoProgress);
    renderSchedule(demoSchedule);
    renderAdminActions(demoAdminActions);
}

function renderDemoData() {
    state.data = loadSavedData();
    renderUserRoster();
    renderCourseRoster();
    populateCourseSelects();
    renderTeachingSessions();
    updateDashboard(state.data.courses, false);
}

async function fetchMoodleCourses() {
    const moodleUrl = (state.config.moodleUrl || DEFAULT_MOODLE_URL).trim();
    const token = (state.config.token || DEFAULT_TOKEN).trim();

    if (!moodleUrl || !token) {
        renderDemoData();
        document.getElementById("statusText").textContent = "Moodle API is not configured yet. The portal is showing demo training data.";
        return;
    }

    try {
        const response = await fetch(`http://127.0.0.1:8001/api/courses?moodleUrl=${encodeURIComponent(moodleUrl)}&token=${encodeURIComponent(token)}`);

        if (!response.ok) {
            const errorPayload = await response.json().catch(() => ({}));
            throw new Error(errorPayload.error || `HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Unexpected Moodle response shape.");
        }

        state.data.courses = data;
        saveState();
        renderDemoData();
        updateDashboard(state.data.courses, true);
        document.getElementById("statusText").textContent = "Connected to Moodle and loaded live course records.";
    } catch (error) {
        console.error("Moodle fetch failed:", error);
        renderDemoData();
        document.getElementById("statusText").textContent = `Moodle connection failed: ${error.message}. Demo data is currently being shown.`;
    }
}

function loadDashboard() {
    fetchMoodleCourses();
}

function loadDemoData() {
    renderDemoData();
}

function handleConfig(event) {
    event.preventDefault();

    const moodleUrl = document.getElementById("moodleUrl").value.trim();
    const token = document.getElementById("moodleToken").value.trim();

    state.config = { moodleUrl, token };
    saveConfig();
    document.getElementById("configStatus").textContent = "Moodle API settings saved. Click the dashboard button to fetch live courses.";
    loadDashboard();
}

function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const role = document.getElementById("role").value;

    state.name = username;
    state.role = role;

    localStorage.setItem("lmsUser", JSON.stringify(state));
    setWelcomeMessage(username, role);
    loadDashboard();
}

function handleRegisterUser(event) {
    event.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const role = document.getElementById("regRole").value;

    state.data.users.push({
        id: Date.now(),
        name,
        email,
        role
    });

    saveState();
    renderUserRoster();
    document.getElementById("registerStatus").textContent = `${name} was registered as ${role}.`;
    event.target.reset();
}

function handleAddCourse(event) {
    event.preventDefault();
    const fullname = document.getElementById("courseTitle").value.trim();
    const shortname = document.getElementById("courseShortname").value.trim();
    const categoryname = document.getElementById("courseCategory").value.trim();

    state.data.courses.push({
        id: Date.now(),
        fullname,
        shortname,
        categoryname
    });

    saveState();
    renderCourseRoster();
    populateCourseSelects();
    renderDemoData();
    document.getElementById("courseStatus").textContent = `${fullname} was created successfully.`;
    event.target.reset();
}

function handleAddMaterial(event) {
    event.preventDefault();
    const courseId = Number(document.getElementById("materialCourse").value);
    const title = document.getElementById("materialTitle").value.trim();
    const type = document.getElementById("materialType").value;

    state.data.materials.push({
        id: Date.now(),
        courseId,
        title,
        type
    });

    saveState();
    renderDemoData();
    document.getElementById("materialStatus").textContent = `${title} was added to the course material list.`;
    event.target.reset();
}

function handleTeaching(event) {
    event.preventDefault();
    const courseId = Number(document.getElementById("teachingCourse").value);
    const topic = document.getElementById("teachingTopic").value.trim();
    const note = document.getElementById("teachingNote").value.trim();

    state.data.teachingSessions.push({
        id: Date.now(),
        courseId,
        topic,
        note
    });

    saveState();
    renderTeachingSessions();
    document.getElementById("teachingStatus").textContent = `Teaching session '${topic}' saved successfully.`;
    event.target.reset();
}

window.addEventListener("DOMContentLoaded", () => {
    const savedUser = JSON.parse(localStorage.getItem("lmsUser") || "null");

    if (savedUser) {
        state.name = savedUser.name || "";
        state.role = savedUser.role || "learner";
        document.getElementById("username").value = state.name;
        document.getElementById("role").value = state.role;
    }

    document.getElementById("moodleUrl").value = state.config.moodleUrl;
    document.getElementById("moodleToken").value = state.config.token;

    setWelcomeMessage(state.name, state.role);
    renderDemoData();
    document.getElementById("configForm").addEventListener("submit", handleConfig);
    document.getElementById("loginForm").addEventListener("submit", handleLogin);
    document.getElementById("registerForm").addEventListener("submit", handleRegisterUser);
    document.getElementById("courseForm").addEventListener("submit", handleAddCourse);
    document.getElementById("materialForm").addEventListener("submit", handleAddMaterial);
    document.getElementById("teachingForm").addEventListener("submit", handleTeaching);
});