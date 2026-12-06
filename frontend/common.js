// ======================================
// SHARED HELPERS (loaded before page scripts)
// ======================================

const UI = {
    USER_KEYS: ["userToken", "userRole", "userEmail", "userId"],
    ADMIN_KEYS: ["adminToken", "adminEmail"],

    clearUserSession() {
        UI.USER_KEYS.forEach((key) => sessionStorage.removeItem(key));
    },

    clearAdminSession() {
        UI.ADMIN_KEYS.forEach((key) => sessionStorage.removeItem(key));
    },

    // Show a message using colour classes instead of inline styles
    setMessage(element, text, type) {
        if (!element) return;
        element.textContent = text || "";
        element.classList.remove("msg-success", "msg-error");
        if (type) element.classList.add(`msg-${type}`);
    },

    // Fetch wrapper: parses JSON safely and handles expired sessions (401)
    async apiFetch(url, options = {}, onUnauthorized = null) {
        const response = await fetch(url, options);

        let result = {};
        try {
            result = await response.json();
        } catch (error) {
            result = {};
        }

        if (response.status === 401 && typeof onUnauthorized === "function") {
            onUnauthorized();
            throw new Error("Your session has expired. Please log in again.");
        }

        return { response, result };
    },

    statusClass(status) {
        switch (String(status || "").toLowerCase()) {
            case "approved":
            case "active":
                return "badge-success";
            case "pending":
                return "badge-warning";
            case "changes requested":
                return "badge-orange";
            case "rejected":
                return "badge-danger";
            default:
                return "badge-neutral";
        }
    },

    badge(text) {
        const badge = document.createElement("span");
        badge.className = `badge ${UI.statusClass(text)}`;
        badge.textContent = text || "Unknown";
        return badge;
    },

    formatDate(value) {
        if (!value) return "";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";
        return date.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    },

    // Allow only http(s) links so a bad URL can never become javascript:
    safeUrl(value) {
        try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol) ? url.href : "#";
        } catch (error) {
            return "#";
        }
    },

    emptyState(text) {
        const box = document.createElement("div");
        box.className = "empty-state";
        box.textContent = text;
        return box;
    },

    statChip(label, value) {
        const chip = document.createElement("div");
        chip.className = "stat-chip";
        const number = document.createElement("strong");
        number.textContent = value;
        const text = document.createElement("span");
        text.textContent = label;
        chip.append(number, text);
        return chip;
    },

    // Adds a Show/Hide button to every password field on the page
    enablePasswordToggles() {
        document.querySelectorAll('input[type="password"]').forEach((input) => {
            const wrapper = document.createElement("div");
            wrapper.className = "password-field";
            input.parentNode.insertBefore(wrapper, input);
            wrapper.appendChild(input);

            const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "toggle-password";
            toggle.textContent = "Show";
            toggle.setAttribute("aria-label", "Show or hide password");

            toggle.addEventListener("click", () => {
                const showing = input.type === "text";
                input.type = showing ? "password" : "text";
                toggle.textContent = showing ? "Show" : "Hide";
            });

            wrapper.appendChild(toggle);
        });
    }
};
