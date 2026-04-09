(function initParticles() {
  var canvas = document.getElementById("particle-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var particles = [];
  var W = 0;
  var H = 0;
  var isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isNarrow = window.matchMedia("(max-width: 768px)").matches;
  var COUNT = isReducedMotion ? 0 : Math.floor(50 + Math.random() * 21);
  if (isNarrow && COUNT > 0) COUNT = Math.min(COUNT, 36);
  var MAX_DIST = 160;
  var COLORS = ["#888888", "#8ED020"];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function initParticleList() {
    particles = [];
    for (var i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        c: COLORS[Math.random() > 0.55 ? 1 : 0]
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    var i;
    var j;
    var p;
    var q;
    var dx;
    var dy;
    var d;
    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (i = 0; i < particles.length; i++) {
      for (j = i + 1; j < particles.length; j++) {
        p = particles[i];
        q = particles[j];
        dx = p.x - q.x;
        dy = p.y - q.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < MAX_DIST) {
          ctx.strokeStyle = "rgba(136, 136, 136, " + (1 - d / MAX_DIST) * 0.35 + ")";
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  resize();
  initParticleList();
  window.addEventListener("resize", function () {
    resize();
    initParticleList();
  });
  requestAnimationFrame(tick);
})();

(function initNavScroll() {
  var nav = document.getElementById("nav");
  if (!nav) return;
  function onScroll() {
    if (window.scrollY > 80) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

(function initMobileNav() {
  var toggle = document.getElementById("nav-toggle");
  var panel = document.getElementById("nav-panel");
  var backdrop = document.getElementById("nav-backdrop");
  if (!toggle || !panel || !backdrop) return;

  var mq = window.matchMedia("(max-width: 900px)");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    panel.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    backdrop.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("nav-open", open);
    if (open) {
      var first = panel.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
    }
  }

  function closeIfMobile() {
    if (mq.matches) setOpen(false);
  }

  toggle.addEventListener("click", function () {
    if (!mq.matches) return;
    setOpen(!panel.classList.contains("is-open"));
  });

  backdrop.addEventListener("click", closeIfMobile);

  panel.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeIfMobile);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeIfMobile();
  });

  function onMqChange() {
    if (!mq.matches) setOpen(false);
  }
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", onMqChange);
  } else if (typeof mq.addListener === "function") {
    mq.addListener(onMqChange);
  }
})();

(function initIntersectionObservers() {
  var obs = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("io-visible");
          obs.unobserve(en.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll("[data-io]").forEach(function (el) {
    obs.observe(el);
  });

  var tlObs = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          tlObs.unobserve(en.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll("[data-io-tl]").forEach(function (el) {
    tlObs.observe(el);
  });
})();

(function initCounters() {
  function ease(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function formatDot(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  var counterObs = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var spans = en.target.querySelectorAll("[data-counter]");
        spans.forEach(function (span) {
          var target = parseInt(span.getAttribute("data-target"), 10);
          var suffix = span.getAttribute("data-suffix") || "";
          var fmt = span.getAttribute("data-format");
          var start = performance.now();
          var dur = 1400;

          function frame(now) {
            var t = Math.min(1, (now - start) / dur);
            var v = Math.round(target * ease(t));
            var body = fmt === "dot" ? formatDot(v) : String(v);
            span.textContent = t >= 1 && suffix ? body + suffix : body;
            if (t < 1) requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        });
        counterObs.unobserve(en.target);
      });
    },
    { threshold: 0.15 }
  );

  var sec = document.querySelector(".cifras");
  if (sec) counterObs.observe(sec);
})();

(function initForm() {
  var form = document.getElementById("form-contacto");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    alert(
      "Gracias por tu consulta. En un sitio en producción, este formulario se enviaría al servidor."
    );
  });
})();
