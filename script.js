(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var navToggle = document.getElementById("navToggle");
  var siteNav = document.getElementById("siteNav");
  var yearEl = document.getElementById("year");
  var form = document.getElementById("contactForm");
  var submitBtn = document.getElementById("submitBtn");
  var formStatus = document.getElementById("formStatus");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function setNavOpen(open) {
    if (!header || !navToggle || !siteNav) return;
    header.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (navToggle && header) {
    navToggle.addEventListener("click", function () {
      setNavOpen(!header.classList.contains("is-open"));
    });

    siteNav.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('a[href^="#"]')) {
        setNavOpen(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 769px)").matches) {
        setNavOpen(false);
      }
    });
  }

  function getErrors(data) {
    var errors = {};
    if (!data.name || data.name.trim().length < 2) {
      errors.name = "이름을 2자 이상 입력해 주세요.";
    }
    if (!data.email) {
      errors.email = "이메일을 입력해 주세요.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.email = "올바른 이메일 형식이 아닙니다.";
    }
    if (!data.message || data.message.trim().length < 10) {
      errors.message = "메시지를 10자 이상 입력해 주세요.";
    }
    return errors;
  }

  function showFieldErrors(errors) {
    var fields = ["name", "email", "message"];
    fields.forEach(function (id) {
      var input = document.getElementById(id);
      var errEl = document.getElementById(id + "Error");
      var msg = errors[id];
      if (input) {
        input.classList.toggle("is-invalid", Boolean(msg));
        if (msg) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
      if (errEl) errEl.textContent = msg || "";
    });
  }

  function clearStatus() {
    if (!formStatus) return;
    formStatus.textContent = "";
    formStatus.classList.remove("is-error");
  }

  if (form && submitBtn) {
    ["name", "email", "message"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", function () {
          clearStatus();
          el.classList.remove("is-invalid");
          var err = document.getElementById(id + "Error");
          if (err) err.textContent = "";
        });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearStatus();

      var data = {
        name: (document.getElementById("name") || {}).value || "",
        email: (document.getElementById("email") || {}).value || "",
        message: (document.getElementById("message") || {}).value || "",
      };

      var errors = getErrors(data);
      if (Object.keys(errors).length) {
        showFieldErrors(errors);
        if (formStatus) {
          formStatus.textContent = "입력 내용을 확인해 주세요.";
          formStatus.classList.add("is-error");
        }
        var first = Object.keys(errors)[0];
        var focusEl = document.getElementById(first);
        if (focusEl) focusEl.focus();
        return;
      }

      showFieldErrors({});
      submitBtn.disabled = true;
      submitBtn.textContent = "전송 중…";

      window.setTimeout(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "보내기";
        form.reset();
        if (formStatus) {
          formStatus.classList.remove("is-error");
          formStatus.textContent = "메시지가 전송되었습니다. 곧 연락드릴게요!";
        }
      }, 900);
    });
  }

  var collisionCanvas = document.getElementById("collisionCanvas");
  if (
    collisionCanvas &&
    collisionCanvas.getContext &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    (function initCollisionParticles(canvas) {
      var ctx = canvas.getContext("2d");
      if (!ctx) return;

      var particles = [];
      var CYCLE_MS = 14000;
      var IMPACT_START = 0.39;
      var IMPACT_END = 0.57;

      function cyclePhase() {
        return (performance.now() % CYCLE_MS) / CYCLE_MS;
      }

      function inImpactWindow(phase) {
        return phase >= IMPACT_START && phase <= IMPACT_END;
      }

      function resize() {
        var dpr = window.devicePixelRatio || 1;
        var w = canvas.clientWidth;
        var h = canvas.clientHeight;
        if (!w || !h) return;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function spawn(centerX, centerY, count, speedMul) {
        var i;
        for (i = 0; i < count; i += 1) {
          var angle = Math.random() * Math.PI * 2;
          var speed = (1.5 + Math.random() * 10) * speedMul;
          var hue = 12 + Math.random() * 55;
          particles.push({
            x: centerX + (Math.random() - 0.5) * 24,
            y: centerY + (Math.random() - 0.5) * 24,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.012 + Math.random() * 0.028,
            r: 0.8 + Math.random() * 3.5,
            hue: hue,
          });
        }
      }

      function tick() {
        var w = canvas.clientWidth;
        var h = canvas.clientHeight;
        var cx = w * 0.5;
        var cy = h * 0.5;
        var phase = cyclePhase();
        var impact = inImpactWindow(phase);

        if (impact) {
          var intensity = 1 - Math.abs(phase - (IMPACT_START + IMPACT_END) / 2) / ((IMPACT_END - IMPACT_START) / 2);
          spawn(cx, cy, Math.floor(18 + intensity * 42), 0.85 + intensity * 1.2);
        } else if (Math.random() < 0.08) {
          spawn(cx, cy, 1, 0.25);
        }

        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(5, 5, 10, 0.22)";
        ctx.fillRect(0, 0, w, h);

        ctx.globalCompositeOperation = "lighter";

        var next = [];
        var p;
        var i;
        for (i = 0; i < particles.length; i += 1) {
          p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.vy += 0.04;
          p.life -= p.decay;
          if (p.life > 0) {
            next.push(p);
            var a = Math.max(0, p.life);
            ctx.beginPath();
            ctx.fillStyle =
              "hsla(" + p.hue + ", 95%, 62%, " + (a * 0.85).toFixed(3) + ")";
            ctx.arc(p.x, p.y, p.r * (0.4 + a * 0.6), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        particles = next;

        requestAnimationFrame(tick);
      }

      resize();
      window.addEventListener("resize", resize);
      requestAnimationFrame(tick);
    })(collisionCanvas);
  }
})();
