document.addEventListener("DOMContentLoaded", function () {
  const navbar = document.getElementById("siteNavbar");
  const backToTop = document.getElementById("backToTop");
  const navLinks = Array.from(document.querySelectorAll(".site-navbar .nav-link"));
  const sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  let ticking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    navbar.classList.toggle("is-scrolled", scrollY > 40);
    backToTop.classList.toggle("is-visible", scrollY > 600);

    let activeId = sections[0] ? sections[0].id : "";
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= 140) {
        activeId = section.id;
      }
    });

    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
      activeId = "contact";
    }

    navLinks.forEach(function (link) {
      const isActive = link.getAttribute("href") === "#" + activeId;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener("resize", updateOnScroll);
  updateOnScroll();

  const navCollapse = document.getElementById("mainNav");
  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      const collapseInstance = window.bootstrap && window.bootstrap.Collapse.getInstance(navCollapse);
      if (collapseInstance) {
        collapseInstance.hide();
      }
    });
  });

  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  const modal = document.getElementById("projectModal");
  const modalTitle = document.getElementById("projectModalTitle");
  const modalDescription = document.getElementById("projectModalDescription");
  const modalTech = document.getElementById("projectModalTech");
  const modalImage = document.getElementById("projectModalImage");

  document.querySelectorAll(".project-button").forEach(function (button) {
    button.addEventListener("click", function () {
      const title = button.dataset.title || "Proyek";
      modalTitle.textContent = title;
      modalDescription.textContent = button.dataset.description || "";
      modalTech.textContent = button.dataset.tech || "-";
      modalImage.src = button.dataset.image || "";
      modalImage.alt = "Tampilan proyek " + title;
    });
  });

  modal.addEventListener("hidden.bs.modal", function () {
    modalImage.src = "images/project1.jpg";
    modalImage.alt = "Pratinjau proyek";
  });

  const form = document.getElementById("contactForm");
  const formAlert = document.getElementById("formAlert");
  const validators = {
    contactName: function (value) { return value.trim().length >= 2; },
    contactEmail: function (value) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()); },
    contactSubject: function (value) { return value.trim().length >= 3; },
    contactMessage: function (value) { return value.trim().length >= 10; }
  };

  function validateField(field) {
    const isValid = validators[field.id](field.value);
    field.classList.toggle("is-valid", isValid);
    field.classList.toggle("is-invalid", !isValid);
    return isValid;
  }

  Object.keys(validators).forEach(function (id) {
    const field = document.getElementById(id);
    field.addEventListener("input", function () {
      if (field.classList.contains("is-invalid") || field.classList.contains("is-valid")) {
        validateField(field);
      }
      formAlert.classList.add("d-none");
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    formAlert.classList.add("d-none");

    let allValid = true;
    let firstInvalid = null;

    Object.keys(validators).forEach(function (id) {
      const field = document.getElementById(id);
      if (!validateField(field) && !firstInvalid) {
        firstInvalid = field;
        allValid = false;
      }
    });

    if (!allValid) {
      firstInvalid.focus();
      return;
    }

    const name = document.getElementById("contactName").value.trim();
    formAlert.textContent = "Validasi berhasil, " + name + ". Pesan belum dikirim karena backend belum tersedia; periksa kembali isian sebelum mengirim melalui email.";
    formAlert.classList.remove("d-none");
    form.reset();
    Object.keys(validators).forEach(function (id) {
      document.getElementById(id).classList.remove("is-valid", "is-invalid");
    });
    formAlert.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});
