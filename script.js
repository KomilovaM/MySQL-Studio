

"use strict";

/* MySQL Studio — Umumiy funksiyalar */

document.addEventListener("DOMContentLoaded", () => {

    const root = document.documentElement;
    const themeButton = document.getElementById("theme-toggle");
    const menuButton = document.getElementById("menu-toggle");
    const navigation = document.querySelector(".navigation");

    // Rang rejimi
    function setTheme(theme) {
        root.setAttribute("data-theme", theme);

        try {
            localStorage.setItem("mysql-studio-theme", theme);
        } catch (error) {
            console.warn(error);
        }

        if (themeButton) {
            themeButton.textContent = theme === "dark" ? "☀" : "☾";
        }
    }

    let savedTheme = "dark";

    try {
        savedTheme = localStorage.getItem("mysql-studio-theme") || "dark";
    } catch (error) {
        console.warn(error);
    }

    setTheme(savedTheme === "light" ? "light" : "dark");

    themeButton?.addEventListener("click", () => {
        const current = root.getAttribute("data-theme");
        setTheme(current === "dark" ? "light" : "dark");
    });

    // Telefon menyusi
    function closeMenu() {
        navigation?.classList.remove("open");
        menuButton?.setAttribute("aria-expanded", "false");

        if (menuButton) {
            menuButton.textContent = "☰";
        }
    }

    menuButton?.addEventListener("click", () => {
        const opened = navigation?.classList.toggle("open");

        menuButton.setAttribute("aria-expanded", String(Boolean(opened)));
        menuButton.textContent = opened ? "✕" : "☰";
    });

    navigation?.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    // Joriy yil
    const year = document.getElementById("current-year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

});

// Xabar chiqarish
function showToast(message, type = "success") {

    document.getElementById("studio-toast")?.remove();

    const toast = document.createElement("div");

    toast.id = "studio-toast";
    toast.textContent = message;
    toast.setAttribute("role", "status");

    Object.assign(toast.style, {
        position: "fixed",
        bottom: "24px",
        left: "50%",
        transform: "translateX(-50%)",
        padding: "14px 22px",
        borderRadius: "12px",
        background: type === "error" ? "#b91c1c" : "#15803d",
        color: "#ffffff",
        zIndex: "9999",
        maxWidth: "90%",
        textAlign: "center",
        boxShadow: "0 8px 30px rgba(0,0,0,.25)"
    });

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}

// SQL kodini nusxalash
async function copyCode(code) {

    if (!code || !code.trim()) {
        showToast("Nusxalash uchun kod mavjud emas.", "error");
        return false;
    }

    try {
        await navigator.clipboard.writeText(code);
        showToast("Kod nusxalandi!");
        return true;

    } catch (error) {
        showToast("Kodni nusxalab bo‘lmadi.", "error");
        return false;
    }
}

// SQL faylini yuklab olish
function downloadSQL(code, filename = "mysql-studio.sql") {

    if (!code || !code.trim()) {
        showToast("Yuklab olish uchun kod mavjud emas.", "error");
        return;
    }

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

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast("SQL fayli yuklab olindi.");
}

// Umumiy funksiyalar
window.MySQLStudio = Object.freeze({
    copyCode,
    downloadSQL,
    showToast
});
