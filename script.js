// Set your real GitHub repo here (e.g. "HeySk777/onyx-browser")
const GITHUB_REPO = "YOUR_USERNAME/YOUR_REPO";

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

// Interactive VPN pill toggle inside preview
const vpnChip = document.getElementById("vpn-toggle");
if (vpnChip) {
    vpnChip.addEventListener("click", () => {
        const isOn = vpnChip.classList.toggle("on");
        vpnChip.textContent = isOn ? "VPN: On • SG" : "VPN: Off";
    });
}

// Interactive preview search (in-page demo, no DuckDuckGo redirect)
const previewForm = document.getElementById("preview-search");
if (previewForm) {
    previewForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("preview-input");
        if (!input) return;
        const q = input.value.trim();
        if (!q) return;
        input.value = "";
        input.placeholder = "Onyx Search runs inside the app — try downloading below!";
    });
}

// Auto-load latest release tag & asset links from GitHub Releases
if (!GITHUB_REPO.includes("YOUR_USERNAME")) {
    const repoUrl = `https://github.com/${GITHUB_REPO}`;
    const navGithub = document.getElementById("nav-github");
    if (navGithub) navGithub.href = repoUrl;

    fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`)
        .then((r) => (r.ok ? r.json() : null))
        .then((rel) => {
            if (!rel) return;
            if (rel.tag_name) {
                const versionText = document.getElementById("version-text");
                if (versionText) versionText.textContent = `${rel.tag_name} • Windows & Android`;
            }
            const exe = (rel.assets || []).find((a) => a.name.toLowerCase().endsWith(".exe"));
            const apk = (rel.assets || []).find((a) => a.name.toLowerCase().endsWith(".apk"));
            if (exe) document.getElementById("dl-win").href = exe.browser_download_url;
            if (apk) document.getElementById("dl-apk").href = apk.browser_download_url;
        })
        .catch(() => {});
}

/* ===== Onyx Pro Animations + Mouse/Touch Tilt ===== */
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
        ".hero .release-badge, .hero h1, .hero-sub, .cta-row, .browser-frame, .section-head, .grid .card"
    );

    revealTargets.forEach((el, index) => {
        el.classList.add("reveal");
        if (el.closest(".grid")) {
            const cardIndex = Array.from(el.parentElement.children).indexOf(el);
            el.style.setProperty("--delay", `${Math.min(cardIndex * 70, 420)}ms`);
        } else if (el.closest(".hero")) {
            el.style.setProperty("--delay", `${Math.min(index * 80, 400)}ms`);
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
            }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );
        revealTargets.forEach((el) => observer.observe(el));
    }

    // Helper: Attach smooth 3D tilt + spotlight for BOTH mouse & touch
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
                el.style.transition = "transform 0.08s ease-out, border-color 0.25s ease, box-shadow 0.25s ease";
                el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scaleOnHover})`;
            });
        }

        function reset() {
            if (rafId) cancelAnimationFrame(rafId);
            el.classList.remove("is-active");
            el.style.transition = "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease";
            el.style.transform = "";
        }

        el.addEventListener("pointermove", (e) => applyPoint(e.clientX, e.clientY));
        el.addEventListener("pointerdown", (e) => applyPoint(e.clientX, e.clientY));
        el.addEventListener("pointerleave", reset);
        el.addEventListener("pointerup", (e) => {
            if (e.pointerType === "touch") reset();
        });
        el.addEventListener("pointercancel", reset);

        // Extra touch fallback for older mobile browsers
        el.addEventListener("touchmove", (e) => {
            if (!e.touches || !e.touches[0]) return;
            applyPoint(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        el.addEventListener("touchend", reset);
    }

    if (!prefersReduced) {
        // 3. Tilt + color spotlight on every feature card
        document.querySelectorAll(".card").forEach((card) => {
            attachTilt(card, 7, 1.02, true);
        });

        // 4. Smooth 3D tilt on hero browser preview (mouse & touch)
        const frame = document.querySelector(".browser-frame");
        if (frame) {
            attachTilt(frame, 4.5, 1.01, false);
        }
    }
})();