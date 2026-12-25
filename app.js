const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    primaryNav.classList.toggle("nav-open", !isOpen);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      primaryNav.classList.remove("nav-open");
    }
  });
}

const year = document.getElementById("current-year");
if (year) year.textContent = String(new Date().getFullYear());

const appointmentForm = document.getElementById("appointment-form");

if (appointmentForm) {
  const department = document.getElementById("department");
  const doctor = document.getElementById("doctor");
  const dateInput = document.getElementById("date");
  const reason = document.getElementById("reason");
  const reasonCount = document.getElementById("reason-count");
  const doctorsByDepartment = {
    Cardiology: ["Dr. Maya Patel"],
    "Family Medicine": ["Dr. Ethan Brooks"],
    Orthopedics: ["Dr. Olivia Chen"],
    "Women's Health": ["Dr. Sofia Rivera"],
    "General Practice": ["Dr. Ethan Brooks"]
  };
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  dateInput.min = localToday;

  const requestedDepartment = new URLSearchParams(window.location.search).get("department");
  if (requestedDepartment && Object.hasOwn(doctorsByDepartment, requestedDepartment)) {
    department.value = requestedDepartment;
    updateDoctors();
  }

  department.addEventListener("change", updateDoctors);
  reason.addEventListener("input", () => {
    reasonCount.textContent = `${reason.value.length} / 500`;
  });

  function updateDoctors() {
    doctor.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = department.value ? "Choose a doctor" : "Choose a department first";
    placeholder.disabled = true;
    placeholder.selected = true;
    doctor.append(placeholder);

    for (const name of doctorsByDepartment[department.value] || []) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      doctor.append(option);
    }
    doctor.disabled = !department.value;
    clearError(department);
    clearError(doctor);
  }

  function clearError(field) {
    const error = document.getElementById(`${field.id}-error`);
    field.removeAttribute("aria-invalid");
    if (error) error.textContent = "";
  }

  function showError(field, message) {
    const error = document.getElementById(`${field.id}-error`);
    field.setAttribute("aria-invalid", "true");
    error.textContent = message;
  }

  for (const field of appointmentForm.querySelectorAll("input, select, textarea")) {
    field.addEventListener("input", () => clearError(field));
    field.addEventListener("change", () => clearError(field));
  }

  appointmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(appointmentForm);
    const fields = {
      name: document.getElementById("patient-name"),
      age: document.getElementById("age"),
      gender: document.getElementById("gender"),
      phone: document.getElementById("phone"),
      email: document.getElementById("email"),
      department,
      doctor,
      date: dateInput,
      time: document.getElementById("time"),
      reason
    };
    const errors = [];
    for (const field of Object.values(fields)) {
      clearError(field);
      if (!field.value.trim()) errors.push([field, "Please complete this field."]);
      else if (!field.validity.valid) errors.push([field, field.validationMessage || "Please check this field."]);
    }
    if (fields.phone.value.trim() && !/^\+?[0-9\s().-]{7,20}$/.test(fields.phone.value.trim())) {
      errors.push([fields.phone, "Enter a valid phone number (at least 7 digits)."]);
    } else if (fields.phone.value.trim() && fields.phone.value.replace(/\D/g, "").length < 7) {
      errors.push([fields.phone, "Enter a valid phone number (at least 7 digits)."]);
    }
    if (fields.date.value && fields.date.value < localToday) {
      errors.push([fields.date, "Please choose today or a future date."]);
    }

    if (errors.length) {
      for (const [field, message] of errors) showError(field, message);
      errors[0][0].focus();
      return;
    }

    const displayDate = new Intl.DateTimeFormat(undefined, {
      dateStyle: "long",
      timeZone: "UTC"
    }).format(new Date(`${formData.get("date")}T00:00:00Z`));
    const rows = [
      ["Patient", formData.get("name").trim()],
      ["Age", formData.get("age")],
      ["Gender", formData.get("gender")],
      ["Mobile", formData.get("phone").trim()],
      ["Email", formData.get("email").trim()],
      ["Department", formData.get("department")],
      ["Doctor", formData.get("doctor")],
      ["Date", displayDate],
      ["Preferred time", formData.get("time")],
      ["Reason", formData.get("reason").trim()]
    ];
    const list = document.getElementById("confirmation-list");
    list.replaceChildren();
    for (const [label, value] of rows) {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      list.append(term, description);
    }
    appointmentForm.hidden = true;
    document.querySelector(".form-heading").hidden = true;
    const successPanel = document.getElementById("success-panel");
    successPanel.hidden = false;
    successPanel.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
