// Direct Release Links
const WINDOWS_URL =
    "https://github.com/serverserver123server-ux/onyx-browser/releases/download/browser/Onyx.Setup.exe";
const ANDROID_URL =
    "https://github.com/serverserver123server-ux/onyx-browser/releases/download/browser/Onyx-Browser.apk";

// Live clock, date & footer year
function updateClock() {
    const now = new Date();
    const clockEl = document.getElementById("live-clock");
    const dateEl = document.getElementById("live-date");
    const yearEl = document.getElementById("year");

    if (clockEl) {
        clockEl.textContent = now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }
    if (dateEl) {
        dateEl.textContent = now.toLocaleDateString([], {
            weekday: "long",
            month: "short",
            day: "numeric"
        });
    }
    if (yearEl) {
        yearEl.textContent = now.getFullYear();
    }
}
updateClock();
setInterval(updateClock, 30000);

// Mobile hamburger menu
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("is-open");
        menuToggle.classList.toggle("is-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("is-open");
            menuToggle.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

// Interactive VPN pill toggle inside preview
const vpnChip = document.getElementById("vpn-toggle");
if (vpnChip) {
    vpnChip.addEventListener("click", () => {
        const isOn = vpnChip.classList.toggle("on");
        vpnChip.textContent = isOn ? "VPN: On • SG" : "VPN: Off";
    });
}

// Interactive preview search (in-page demo, no external redirect)
const previewForm = document.getElementById("preview-search");
if (previewForm) {
    previewForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("preview-input");
        if (!input) return;
        const q = input.value.trim();
        if (!q) return;
        input.value = "";
        input.placeholder = "Onyx Search runs inside the app — download below!";
    });
}

// Smooth FAQ Accordion
document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-q");
    const panel = item.querySelector(".faq-a");
    if (!btn || !panel) return;

    btn.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");

        // Close other items for a clean accordion feel
        document.querySelectorAll(".faq-item.is-open").forEach((openItem) => {
            if (openItem !== item) {
                openItem.classList.remove("is-open");
                const otherBtn = openItem.querySelector(".faq-q");
                const otherPanel = openItem.querySelector(".faq-a");
                if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
                if (otherPanel) otherPanel.style.maxHeight = null;
            }
        });

        if (isOpen) {
            item.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
            panel.style.maxHeight = null;
        } else {
            item.classList.add("is-open");
            btn.setAttribute("aria-expanded", "true");
            panel.style.maxHeight = `${panel.scrollHeight}px`;
        }
    });
});

/* ===== Onyx Pro Animations (Scroll Reveal, Counters, Tilt & Spotlight) ===== */
(function() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Top scroll progress bar
    const progressBar = document.getElementById("scroll-progress");

    function updateProgress() {
        if (!progressBar) return;
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        progressBar.style.width = `${pct}%`;
    }
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    // 2. Staggered scroll reveal via IntersectionObserver
    const revealTargets = document.querySelectorAll(
        ".hero .release-badge, .hero h1, .hero-sub, .cta-row, .browser-frame, " +
        ".stats-grid .stat-item, .section-head, .grid .card, .showcase-row, " +
        ".platform-card, .faq-item, .final-cta-box"
    );

    revealTargets.forEach((el, index) => {
        el.classList.add("reveal");
        const parent = el.parentElement;
        if (parent && (parent.classList.contains("grid") || parent.classList.contains("stats-grid") || parent.classList.contains("platform-grid") || parent.classList.contains("faq-list"))) {
            const idx = Array.from(parent.children).indexOf(el);
            el.style.setProperty("--delay", `${Math.min(idx * 75, 420)}ms`);
        } else if (el.closest(".hero")) {
            el.style.setProperty("--delay", `${Math.min(index * 75, 380)}ms`);
        }
    });

    if (prefersReduced || !("IntersectionObserver" in window)) {
        revealTargets.forEach((el) => el.classList.add("is-visible"));
    } else {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
        );
        revealTargets.forEach((el) => observer.observe(el));
    }

    // 3. Animated stat counters
    const statNums = document.querySelectorAll(".stat-num[data-count]");
    if (!prefersReduced && "IntersectionObserver" in window && statNums.length) {
        const countObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    const target = Number(el.dataset.count || 0);
                    const suffix = el.dataset.suffix || "";
                    const duration = 900;
                    const start = performance.now();

                    function tick(now) {
                        const p = Math.min(1, (now - start) / duration);
                        const eased = 1 - Math.pow(1 - p, 3);
                        el.textContent = `${Math.round(target * eased)}${suffix}`;
                        if (p < 1) requestAnimationFrame(tick);
                    }
                    requestAnimationFrame(tick);
                    obs.unobserve(el);
                });
            }, { threshold: 0.4 }
        );
        statNums.forEach((el) => countObserver.observe(el));
    }

    // 4. Smooth 3D tilt + spotlight for BOTH mouse & touch
    function attachTilt(el, maxTilt, scaleOnHover, trackSpotlight) {
        let rafId = null;

        function applyPoint(clientX, clientY) {
            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const px = Math.max(0, Math.min(rect.width, clientX - rect.left));
            const py = Math.max(0, Math.min(rect.height, clientY - rect.top));
            const x = px / rect.width - 0.5;
            const y = py / rect.height - 0.5;

            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                if (trackSpotlight) {
                    el.style.setProperty("--mx", `${px}px`);
                    el.style.setProperty("--my", `${py}px`);
                    el.classList.add("is-active");
                }
                const rx = (-y * maxTilt * 2).toFixed(2);
                const ry = (x * maxTilt * 2).toFixed(2);
                el.style.transition =
                    "transform 0.08s ease-out, border-color 0.25s ease, box-shadow 0.25s ease";
                el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scaleOnHover})`;
            });
        }

        function reset() {
            if (rafId) cancelAnimationFrame(rafId);
            el.classList.remove("is-active");
            el.style.transition =
                "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease";
            el.style.transform = "";
        }

        el.addEventListener("pointermove", (e) => applyPoint(e.clientX, e.clientY));
        el.addEventListener("pointerdown", (e) => applyPoint(e.clientX, e.clientY));
        el.addEventListener("pointerleave", reset);
        el.addEventListener("pointerup", (e) => {
            if (e.pointerType === "touch") reset();
        });
        el.addEventListener("pointercancel", reset);

        el.addEventListener(
            "touchmove",
            (e) => {
                if (!e.touches || !e.touches[0]) return;
                applyPoint(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: true }
        );
        el.addEventListener("touchend", reset);
    }

    if (!prefersReduced) {
        document.querySelectorAll(".card, .platform-card, .mini-ui-card").forEach((card) => {
            attachTilt(card, 6, 1.018, true);
        });

        const frame = document.querySelector(".browser-frame");
        if (frame) {
            attachTilt(frame, 4, 1.008, false);
        }
    }
})();