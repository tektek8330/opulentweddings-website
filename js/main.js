(function () {
  var header = document.querySelector("[data-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");
  var page = document.body.dataset.page;

  function setPageInert(on) {
    document.querySelectorAll("main, .site-footer").forEach(function (el) {
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  }

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Menu";
    document.body.classList.remove("nav-open");
    setPageInert(false);
  }

  if (nav && page) {
    nav.querySelectorAll("a").forEach(function (link) {
      if (link.getAttribute("href") === page) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
      document.body.classList.toggle("nav-open", open);
      setPageInert(open);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.querySelectorAll("[data-filter]").forEach(function (group) {
    var scope = document.querySelector(group.getAttribute("data-filter"));
    if (!scope) return;
    var buttons = group.querySelectorAll("[data-filter-value]");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var value = button.getAttribute("data-filter-value");
        buttons.forEach(function (item) {
          item.setAttribute("aria-pressed", item === button ? "true" : "false");
        });
        scope.querySelectorAll("[data-region]").forEach(function (card) {
          var show = value === "all" || card.getAttribute("data-region") === value;
          card.hidden = !show;
        });
      });
    });
  });

  var form = document.querySelector("[data-enquiry]");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var checks = [
        { name: "name", message: "Please add your name." },
        { name: "email", message: "Enter a valid email address.", email: true },
        { name: "destination", message: "Choose a destination." },
        { name: "message", message: "Tell us a little about the day." }
      ];
      var valid = true;

      form.querySelectorAll(".field-error").forEach(function (el) { el.remove(); });
      Array.prototype.forEach.call(form.elements, function (field) {
        if (field.removeAttribute) field.removeAttribute("aria-invalid");
      });

      checks.forEach(function (check) {
        var field = form.elements[check.name];
        var value = String(data.get(check.name) || "").trim();
        var badEmail = check.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        if (!field || !value || badEmail) {
          valid = false;
          if (!field) return;
          field.setAttribute("aria-invalid", "true");
          var error = document.createElement("p");
          error.className = "field-error";
          error.textContent = value && badEmail ? "Enter a valid email address." : check.message;
          field.closest(".field").appendChild(error);
        }
      });

      if (!valid) {
        var firstInvalid = form.querySelector("[aria-invalid='true']");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var lines = [
        "Name: " + String(data.get("name")).trim(),
        data.get("partner") ? "Partner: " + String(data.get("partner")).trim() : "",
        "Email: " + String(data.get("email")).trim(),
        data.get("phone") ? "Phone: " + String(data.get("phone")).trim() : "",
        data.get("date") ? "Wedding date: " + data.get("date") : "",
        data.get("guests") ? "Guests: " + data.get("guests") : "",
        "Destination: " + data.get("destination"),
        data.get("ceremony") ? "Ceremony: " + data.get("ceremony") : ""
      ].filter(Boolean);

      var subject = encodeURIComponent("Wedding enquiry from " + String(data.get("name")).trim());
      var body = encodeURIComponent(lines.join("\n") + "\n\n" + String(data.get("message")).trim());
      var success = document.querySelector("[data-enquiry-success]");
      if (success) {
        success.hidden = false;
        form.hidden = true;
      }
      window.location.href = "mailto:opulentweddingphuket@gmail.com?subject=" + subject + "&body=" + body;
    });
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  var deferredPosters = document.querySelectorAll("video[data-poster]");
  function attachPoster(video) {
    if (!video.getAttribute("poster") && video.dataset.poster) {
      video.setAttribute("poster", video.dataset.poster);
    }
  }
  if (deferredPosters.length) {
    if ("IntersectionObserver" in window) {
      var posterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          attachPoster(entry.target);
          posterObserver.unobserve(entry.target);
        });
      }, { rootMargin: "400px 0px" });
      deferredPosters.forEach(function (video) {
        posterObserver.observe(video);
      });
    } else {
      deferredPosters.forEach(attachPoster);
    }
  }
})();
