document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("rescueForm");
  if (!form) return;

  const fullNameInput = document.getElementById("fullName");
  const emailInput = document.getElementById("email");
  const interestSelect = document.getElementById("interestType");
  const availabilityInput = document.getElementById("availability");
  const experienceSelect = document.getElementById("experience");
  const messageInput = document.getElementById("message");

  const interestTip = document.getElementById("interestTip");
  const formFeedback = document.getElementById("formFeedback");
  const savedBanner = document.getElementById("savedBanner");

  const STORAGE_KEY = "tcar_latest_inquiry";

  const interestDetails = {
    volunteer:
      "Volunteer Tip: Weekend adoption events run Saturdays from 9:00 AM to 4:00 PM. No prior shelter experience is needed!",
    foster:
      "Foster Tip: We provide all crates, food, bowls, and 100% of veterinary care at zero cost to foster families.",
    adoption:
      "Adoption Tip: Every adoptable pet is spayed/neutered, microchipped, and up to date on vaccinations before going home.",
    partner:
      "Partnership Tip: Local businesses and community groups can sponsor supply drives or host monthly pop-up events."
  };

  // 1. Interactive Feature: Show tailored guidance when Interest Type changes
  interestSelect.addEventListener("change", () => {
    const selected = interestSelect.value;
    if (interestDetails[selected]) {
      interestTip.textContent = interestDetails[selected];
      interestTip.hidden = false;
    } else {
      interestTip.textContent = "";
      interestTip.hidden = true;
    }
  });

    // 2. Browser Storage: Load saved inquiry, pre-fill contact fields, and display banner
  function renderSavedInquiry() {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      savedBanner.hidden = true;
      return;
    }

    try {
      const data = JSON.parse(rawData);

      // Pre-fill Name and Email fields from localStorage for convenience
      if (data.fullName && !fullNameInput.value) {
        fullNameInput.value = data.fullName;
      }
      if (data.email && !emailInput.value) {
        emailInput.value = data.email;
      }

      savedBanner.innerHTML = `
        <p><strong>Welcome back, ${escapeHTML(data.fullName)}!</strong> We saved your recent inquiry regarding <strong>${escapeHTML(data.interestLabel)}</strong> (submitted ${escapeHTML(data.submittedAt)}) and pre-filled your contact details below.</p>
        <button type="button" id="clearSavedBtn" class="secondary-btn">Clear Saved Inquiry</button>
      `;
      savedBanner.hidden = false;

      const clearBtn = document.getElementById("clearSavedBtn");
      clearBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        savedBanner.hidden = true;
        formFeedback.hidden = true;
        form.reset();
        interestTip.hidden = true;
      });
    } catch (err) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }


  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function showError(inputEl, message) {
    const errorSpan = document.getElementById(`${inputEl.id}Error`);
    inputEl.classList.add("input-error");
    inputEl.setAttribute("aria-invalid", "true");
    if (errorSpan) {
      errorSpan.textContent = message;
    }
  }

  function clearErrors() {
    const inputs = [
      fullNameInput,
      emailInput,
      interestSelect,
      availabilityInput,
      experienceSelect,
      messageInput
    ];
    inputs.forEach((el) => {
      el.classList.remove("input-error");
      el.removeAttribute("aria-invalid");
      const errorSpan = document.getElementById(`${el.id}Error`);
      if (errorSpan) errorSpan.textContent = "";
    });
  }

  // 3. Validate User Input & Save Valid Submissions to localStorage
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    let isValid = true;
    let firstInvalid = null;

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const interest = interestSelect.value;
    const availability = availabilityInput.value.trim();
    const experience = experienceSelect.value;
    const message = messageInput.value.trim();

    if (fullName.length < 2) {
      showError(fullNameInput, "Please enter your full name (at least 2 characters).");
      isValid = false;
      firstInvalid = firstInvalid || fullNameInput;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      showError(emailInput, "Please enter a valid email address (for example, alex@example.com).");
      isValid = false;
      firstInvalid = firstInvalid || emailInput;
    }

    if (!interest) {
      showError(interestSelect, "Please select how you would like to help.");
      isValid = false;
      firstInvalid = firstInvalid || interestSelect;
    }

    if (availability.length < 3) {
      showError(availabilityInput, "Please share your general availability.");
      isValid = false;
      firstInvalid = firstInvalid || availabilityInput;
    }

    if (!experience) {
      showError(experienceSelect, "Please select your pet care experience level.");
      isValid = false;
      firstInvalid = firstInvalid || experienceSelect;
    }

    if (message.length < 10) {
      showError(messageInput, "Please enter a message of at least 10 characters.");
      isValid = false;
      firstInvalid = firstInvalid || messageInput;
    }

    if (!isValid) {
      formFeedback.className = "feedback-banner error-banner";
      formFeedback.textContent = "Please fix the highlighted fields below before submitting.";
      formFeedback.hidden = false;
      firstInvalid.focus();
      return;
    }

    const interestLabel = interestSelect.options[interestSelect.selectedIndex].text;
    const inquiryRecord = {
      fullName,
      email,
      interest,
      interestLabel,
      availability,
      experience,
      message,
      submittedAt: new Date().toLocaleDateString()
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(inquiryRecord));

    formFeedback.className = "feedback-banner success-banner";
    formFeedback.textContent = `Thank you, ${fullName}! Your ${interestLabel.toLowerCase()} inquiry has been recorded and saved in your browser.`;
    formFeedback.hidden = false;

    form.reset();
    interestTip.hidden = true;
    renderSavedInquiry();
  });

  renderSavedInquiry();
});
