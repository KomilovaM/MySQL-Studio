
"use strict";

(() => {

    const THEME_KEY = "mysql-studio-theme";
    const root = document.documentElement;

    // Saqlangan rang rejimini olish

    function getTheme() {
        try {
            const saved = localStorage.getItem(THEME_KEY);
            return saved === "dark" ? "dark" : "light";
        } catch {
            return "light";
        }
    }

    function applyTheme(theme) {
        root.setAttribute("data-theme", theme);

        const button = document.getElementById("theme-toggle");

        if (button) {
            button.textContent = theme === "dark" ? "☀" : "☾";

            const label = theme === "dark"
                ? "Oq rejimga o‘tish"
                : "Qora rejimga o‘tish";

            button.title = label;
            button.setAttribute("aria-label", label);
        }
    }

    applyTheme(getTheme());

    // Bildirishnomalar

    let toastTimer;

    function showToast(message, type = "success") {

        let toast = document.getElementById("studio-toast");

        if (!toast) {
            toast = document.createElement("div");
            toast.id = "studio-toast";
            toast.setAttribute("role", "status");
            document.body.appendChild(toast);
        }

        clearTimeout(toastTimer);

        toast.className = "toast " +
            (type === "error" ? "toast-error" : "toast-success");

        toast.textContent = message;
        toast.hidden = false;

        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 3000);
    }

    // Kodni nusxalash

    async function copyCode(code) {

        code = String(code ?? "");

        if (!code.trim()) {
            showToast("Nusxalanadigan kod mavjud emas.", "error");
            return false;
        }

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(code);
            } else {
                const area = document.createElement("textarea");

                area.value = code;
                area.style.position = "fixed";
                area.style.opacity = "0";

                document.body.appendChild(area);
                area.select();

                try {
                    if (!document.execCommand("copy")) {
                        throw new Error("Copy failed");
                    }
                } finally {
                    area.remove();
                }
            }

            showToast("Kod nusxalandi!");
            return true;

        } catch {
            showToast("Kodni nusxalab bo‘lmadi.", "error");
            return false;
        }
    }

    // SQL faylini yuklash

    function downloadSQL(code, filename = "main.sql") {

        code = String(code ?? "");

        if (!code.trim()) {
            showToast("Yuklanadigan kod mavjud emas.", "error");
            return;
        }

        try {
            const blob = new Blob([code], {
                type: "text/plain;charset=utf-8"
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = filename;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);

            showToast("SQL fayli tayyorlandi.");

        } catch {
            showToast("Faylni yuklab bo‘lmadi.", "error");
        }
    }

    // Barcha sahifalar uchun umumiy funksiyalar

    window.MySQLStudio = Object.freeze({
        copyCode,
        downloadSQL,
        showToast
    });

    document.addEventListener("DOMContentLoaded", () => {

        applyTheme(getTheme());

        const themeButton = document.getElementById("theme-toggle");

        if (themeButton) {

            themeButton.addEventListener("click", () => {

                const current = root.getAttribute("data-theme");

                const next = current === "dark"
                    ? "light"
                    : "dark";

                applyTheme(next);

                try {
                    localStorage.setItem(THEME_KEY, next);
                } catch {
                    // Xotira mavjud bo‘lmasa
                }

            });

        }

        // Mobil menyu

        const menuButton = document.getElementById("menu-toggle");
        const navigation = document.querySelector(".navigation");

        if (menuButton && navigation) {

            menuButton.setAttribute("aria-expanded", "false");

            function closeMenu() {
                navigation.classList.remove("open");
                menuButton.textContent = "☰";
                menuButton.setAttribute("aria-expanded", "false");
            }

            menuButton.addEventListener("click", () => {

                const opened = navigation.classList.toggle("open");

                menuButton.textContent = opened ? "✕" : "☰";

                menuButton.setAttribute(
                    "aria-expanded",
                    String(opened)
                );

            });

            navigation.querySelectorAll("a").forEach(link => {
                link.addEventListener("click", closeMenu);
            });

            document.addEventListener("click", event => {

                if (
                    !navigation.contains(event.target) &&
                    !menuButton.contains(event.target)
                ) {
                    closeMenu();
                }

            });

            document.addEventListener("keydown", event => {
                if (event.key === "Escape") {
                    closeMenu();
                }
            });

        }

        // Joriy yil

        const year = document.getElementById("current-year");

        if (year) {
            year.textContent = new Date().getFullYear();
        }

    });

    // Boshqa oynalarda rang rejimini yangilash

    window.addEventListener("storage", event => {

        if (event.key === THEME_KEY) {
            applyTheme(getTheme());
        }

    });

})();
