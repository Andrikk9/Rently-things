import "/src/sass/prototype.scss";

const views = [...document.querySelectorAll("[data-view]")];
const navItems = [...document.querySelectorAll("[data-navigate]")];
const sectionTitle = document.querySelector("#current-section");
const sidebar = document.querySelector("#sidebar");
const toast = document.querySelector("#toast");
let toastTimer;

const labels = {
  explore: "Find a car",
  trips: "My trips",
  detail: "Car details",
  booking: "Review booking",
  host: "Host dashboard",
  listing: "List a car",
  messages: "Messages",
  profile: "Profile & verification",
  account: "Sign-in & security",
  help: "Help center",
  admin: "Admin preview",
};

function showView(name) {
  if (!labels[name]) return;

  views.forEach((view) => {
    view.classList.toggle("is-active", view.dataset.view === name);
  });
  navItems.forEach((item) => {
    if (!item.classList.contains("side-nav__item")) return;
    item.classList.toggle("is-current", item.dataset.navigate === name);
  });
  sectionTitle.textContent = labels[name];
  sidebar.classList.remove("is-open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

document.addEventListener("click", (event) => {
  const navigate = event.target.closest("[data-navigate]");
  if (navigate) {
    event.preventDefault();
    showView(navigate.dataset.navigate);
    return;
  }

  const toastTrigger = event.target.closest("[data-toast]");
  if (toastTrigger) {
    event.preventDefault();
    showToast(toastTrigger.dataset.toast);
    return;
  }

  const favorite = event.target.closest(".favorite");
  if (favorite) {
    event.stopPropagation();
    favorite.classList.toggle("is-saved");
    favorite.textContent = favorite.classList.contains("is-saved") ? "♥" : "♡";
    showToast(favorite.classList.contains("is-saved") ? "Saved to your favourites." : "Removed from your favourites.");
    return;
  }

  if (event.target.closest("[data-open-detail]")) {
    showView("detail");
    return;
  }

  const filter = event.target.closest(".filter-chip");
  if (filter) {
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.remove("is-selected"));
    filter.classList.add("is-selected");
  }
});

document.addEventListener("keydown", (event) => {
  const card = event.target.closest("[data-open-detail]");
  if (card && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    showView("detail");
  }
});

document.querySelector("#menu-toggle").addEventListener("click", () => {
  sidebar.classList.toggle("is-open");
});

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showView("explore");
  showToast("Showing cars near Copenhagen for your selected dates.");
});

document.querySelector("#filter-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const expanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!expanded));
  document.querySelector(".filter-row").classList.toggle("is-expanded", !expanded);
  showToast(expanded ? "Showing popular filters." : "Choose a car type or trip option.");
});

document.querySelectorAll(".segmented-tabs button").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".segmented-tabs button").forEach((item) => {
      item.classList.remove("is-selected");
      item.setAttribute("aria-selected", "false");
    });
    tab.classList.add("is-selected");
    tab.setAttribute("aria-selected", "true");
    if (tab.textContent.includes("Past")) {
      showToast("Past trips will appear here once a trip is complete.");
    }
  });
});

document.querySelector("#confirm-booking").addEventListener("click", () => {
  showToast("Booking request sent! The host will be in touch.");
});

let listingStep = 1;
const listingPanels = [...document.querySelectorAll(".listing-panel")];
const listingSteps = [...document.querySelectorAll(".listing-step")];
const stepCurrent = document.querySelector("#step-current");
const listingBack = document.querySelector("#listing-back");
const listingNext = document.querySelector("#listing-next");

function updateListingStep() {
  listingPanels.forEach((panel) => {
    panel.classList.toggle("is-active", Number(panel.dataset.step) === listingStep);
  });
  listingSteps.forEach((step) => {
    const stepNumber = Number(step.dataset.stepLabel);
    step.classList.toggle("is-active", stepNumber === listingStep);
    step.classList.toggle("is-complete", stepNumber < listingStep);
  });
  stepCurrent.textContent = String(listingStep);
  listingBack.hidden = listingStep === 1;
  listingNext.innerHTML = listingStep === 4
    ? 'Save draft <svg><use href="#i-check"/></svg>'
    : 'Continue <svg><use href="#i-arrow"/></svg>';
}

listingBack.addEventListener("click", () => {
  listingStep = Math.max(1, listingStep - 1);
  updateListingStep();
});

listingNext.addEventListener("click", () => {
  if (listingStep === 4) {
    showToast("Your car listing has been saved as a draft.");
    showView("host");
    return;
  }
  listingStep += 1;
  updateListingStep();
});

const conversations = {
  louise: {
    initials: "LS",
    name: "Louise S.",
    vehicle: "Volvo XC40 Recharge",
    dates: "Jun 20 – Jun 22 · Booking confirmed",
    messages: [
      ["received", "Hi Alex! Your trip is coming up soon. I’ll have the car charged and ready for you. 😊", "10:38"],
      ["sent", "That’s so kind, thank you! Is there a good spot nearby to pick up a coffee?", "10:40 · Seen"],
      ["received", "There’s a lovely little bakery just on the corner. Looking forward to your trip!", "10:42"],
    ],
  },
  mikkel: {
    initials: "MK",
    name: "Mikkel K.",
    vehicle: "Volkswagen ID.4",
    dates: "Jun 27 – Jun 29 · Booking request",
    messages: [
      ["received", "Hi Alex, happy to answer any questions about the ID.4 before your trip.", "Yesterday"],
      ["sent", "Thanks! I’m looking forward to hearing back about the booking.", "Yesterday · Seen"],
    ],
  },
  jamie: {
    initials: "JN",
    name: "Jamie N.",
    vehicle: "Volkswagen ID.4",
    dates: "Jun 12 – Jun 14 · Trip complete",
    messages: [
      ["received", "Thanks so much for sharing the car. We had a great weekend!", "Jun 14"],
      ["sent", "So glad you enjoyed it. Thanks for taking such good care of the car!", "Jun 14 · Seen"],
    ],
  },
};

document.querySelectorAll("[data-conversation]").forEach((conversation) => {
  conversation.addEventListener("click", () => {
    const selected = conversations[conversation.dataset.conversation];
    if (!selected) return;

    document.querySelectorAll("[data-conversation]").forEach((item) => item.classList.remove("is-active"));
    conversation.classList.add("is-active");
    document.querySelector("#chat-avatar").textContent = selected.initials;
    document.querySelector("#chat-name").textContent = selected.name;
    document.querySelector(".chat__booking strong").textContent = selected.vehicle;
    document.querySelector(".chat__booking small").textContent = selected.dates;
    document.querySelector("#chat-body").innerHTML = selected.messages
      .map(([direction, message, time]) => `<div class="message message--${direction}"><p>${message}</p><small>${time}</small></div>`)
      .join("");
  });
});

document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    const panelName = tab.dataset.authTab;
    document.querySelectorAll("[data-auth-tab]").forEach((item) => {
      item.classList.toggle("is-selected", item === tab);
      item.setAttribute("aria-selected", String(item === tab));
    });
    document.querySelectorAll("[data-auth-panel]").forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.authPanel === panelName);
    });
  });
});

document.querySelectorAll("[data-auth-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showToast(form.dataset.authForm === "login"
      ? "You’re signed in for this prototype."
      : "Your sample account is ready.");
  });
});

document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const input = button.parentElement.querySelector("input");
    const reveal = input.type === "password";
    input.type = reveal ? "text" : "password";
    button.textContent = reveal ? "Hide" : "Show";
    button.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
  });
});

document.querySelector("#message-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#message-input");
  const message = input.value.trim();
  if (!message) return;

  const messageElement = document.createElement("div");
  messageElement.className = "message message--sent";
  const paragraph = document.createElement("p");
  paragraph.textContent = message;
  const timestamp = document.createElement("small");
  timestamp.textContent = "Now · Sent";
  messageElement.append(paragraph, timestamp);
  document.querySelector("#chat-body").append(messageElement);
  input.value = "";
  messageElement.scrollIntoView({ block: "nearest", behavior: "smooth" });
});

updateListingStep();
