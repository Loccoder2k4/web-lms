const state = {
  courses: [],
  selectedCourseId: null
};

const courseList = document.getElementById("courseList");
const lessonList = document.getElementById("lessonList");
const courseTitle = document.getElementById("courseTitle");
const courseDescription = document.getElementById("courseDescription");
const announcementList = document.getElementById("announcementList");
const submissionList = document.getElementById("submissionList");
const enrollCourse = document.getElementById("enrollCourse");
const submissionCourse = document.getElementById("submissionCourse");
const enrollForm = document.getElementById("enrollForm");
const submissionForm = document.getElementById("submissionForm");
const enrollMessage = document.getElementById("enrollMessage");
const submissionMessage = document.getElementById("submissionMessage");

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

function renderStats(summary) {
  document.getElementById("totalCourses").textContent = summary.totalCourses;
  document.getElementById("totalLessons").textContent = summary.totalLessons;
  document.getElementById("totalEnrollments").textContent = summary.totalEnrollments;
  document.getElementById("totalSubmissions").textContent = summary.totalSubmissions;
}

function renderCourseOptions() {
  const options = state.courses
    .map((course) => `<option value="${course.id}">${course.title}</option>`)
    .join("");

  enrollCourse.innerHTML = options;
  submissionCourse.innerHTML = options;
}

function renderCourses() {
  courseList.innerHTML = state.courses
    .map(
      (course) => `
        <article class="course-card ${course.id === state.selectedCourseId ? "active" : ""}" data-id="${course.id}">
          <h4>${course.title}</h4>
          <div class="course-meta">
            <span>${course.category}</span>
            <span>${course.teacher}</span>
          </div>
          <p>${course.description}</p>
          <div class="progress-row">
            <small>Progress ${course.progress}%</small>
            <div class="progress-bar">
              <span style="width: ${course.progress}%"></span>
            </div>
          </div>
        </article>
      `
    )
    .join("");

  document.querySelectorAll(".course-card").forEach((card) => {
    card.addEventListener("click", () => selectCourse(Number(card.dataset.id)));
  });
}

async function selectCourse(courseId) {
  state.selectedCourseId = courseId;
  renderCourses();

  const course = await fetchJson(`/api/courses/${courseId}`);
  courseTitle.textContent = course.title;
  courseDescription.textContent = course.description;

  lessonList.classList.remove("empty-state");
  lessonList.innerHTML = course.lessons
    .map(
      (lesson) => `
        <article class="lesson-card">
          <div class="course-meta">
            <span>${lesson.duration}</span>
          </div>
          <h4>${lesson.title}</h4>
          <p>${lesson.summary}</p>
        </article>
      `
    )
    .join("");
}

function renderAnnouncements(items) {
  announcementList.innerHTML = items
    .map(
      (item) => `
        <article class="announcement-card">
          <div class="course-meta">
            <span>${item.date}</span>
          </div>
          <h4>${item.title}</h4>
          <p>${item.content}</p>
        </article>
      `
    )
    .join("");
}

function renderSubmissions(items) {
  submissionList.innerHTML = items
    .slice(0, 6)
    .map(
      (item) => `
        <article class="submission-card">
          <div class="submission-meta">
            <span>${item.studentName}</span>
            <span>${item.courseTitle}</span>
            <span>${new Date(item.createdAt).toLocaleString()}</span>
          </div>
          <p>${item.note}</p>
        </article>
      `
    )
    .join("");
}

async function loadDashboard() {
  const [summary, courses, announcements, submissions] = await Promise.all([
    fetchJson("/api/summary"),
    fetchJson("/api/courses"),
    fetchJson("/api/announcements"),
    fetchJson("/api/submissions")
  ]);

  state.courses = courses;
  state.selectedCourseId = courses[0]?.id ?? null;

  renderStats(summary);
  renderCourseOptions();
  renderCourses();
  renderAnnouncements(announcements);
  renderSubmissions(submissions);

  if (state.selectedCourseId) {
    await selectCourse(state.selectedCourseId);
  }
}

enrollForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  enrollMessage.textContent = "Saving enrollment...";

  try {
    const payload = {
      studentName: document.getElementById("enrollName").value.trim(),
      courseId: Number(enrollCourse.value)
    };

    const result = await fetchJson("/api/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    enrollMessage.textContent = result.message;
    enrollForm.reset();
    await loadDashboard();
  } catch (error) {
    enrollMessage.textContent = error.message;
  }
});

submissionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  submissionMessage.textContent = "Submitting note...";

  try {
    const payload = {
      studentName: document.getElementById("submissionName").value.trim(),
      courseId: Number(submissionCourse.value),
      note: document.getElementById("submissionNote").value.trim()
    };

    const result = await fetchJson("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    submissionMessage.textContent = result.message;
    submissionForm.reset();
    await loadDashboard();
  } catch (error) {
    submissionMessage.textContent = error.message;
  }
});

loadDashboard().catch((error) => {
  courseList.innerHTML = `<p class="empty-state">${error.message}</p>`;
});
