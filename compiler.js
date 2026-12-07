
"use strict";

(() => {

    const API_URL = "/.netlify/functions/mysql";
    const MAX_SQL_LENGTH = 20000;
    const TIMEOUT = 15000;

    const EXAMPLE_SQL = `-- MySQL Studio

CREATE TABLE talabalar (
    id INT PRIMARY KEY,
    ism VARCHAR(50),
    ball INT
);

INSERT INTO talabalar VALUES
(1, 'Ali', 85),
(2, 'Malika', 95),
(3, 'Sardor', 70);

SELECT * FROM talabalar;`;

    document.addEventListener("DOMContentLoaded", () => {

        const editor = document.getElementById("sql-code");
        const runButton = document.getElementById("run-code");
        const clearButton = document.getElementById("clear-code");
        const exampleButton = document.getElementById("example-code");
        const copyButton = document.getElementById("copy-code");
        const downloadButton = document.getElementById("download-code");
        const checkButton = document.getElementById("check-code");

        const serverStatus = document.getElementById("server-status");
        const executionTime = document.getElementById("execution-time");
        const output = document.getElementById("result-output");

        let running = false;

        if (!editor || !runButton || !output) {
            return;
        }

        // Boshqa sahifadan yuborilgan kod

        try {

            const importedCode = sessionStorage.getItem(
                "mysql-studio-code"
            );

            if (importedCode !== null) {
                editor.value = importedCode;
                sessionStorage.removeItem("mysql-studio-code");
            }

        } catch {
            // Brauzer xotirasi mavjud emas
        }

        // Server holati

        function setServerStatus(message, ready) {

            serverStatus.textContent = message;

            serverStatus.style.color = ready
                ? "var(--success)"
                : "var(--danger)";

            serverStatus.style.background = ready
                ? "#22c55e18"
                : "#ef444418";
        }

        // Serverga so‘rov yuborish

        async function request(options = {}) {

            const controller = new AbortController();

            const timer = setTimeout(() => {
                controller.abort();
            }, TIMEOUT);

            try {

                const response = await fetch(API_URL, {
                    ...options,
                    signal: controller.signal,
                    cache: "no-store"
                });

                const contentType =
                    response.headers.get("content-type") || "";

                if (!contentType.includes("application/json")) {
                    throw new Error(
                        "MySQL serveri hali ulanmagan."
                    );
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error ||
                        data.message ||
                        "Serverda xatolik yuz berdi."
                    );
                }

                return data;

            } finally {
                clearTimeout(timer);
            }
        }

        // Serverni tekshirish

        async function checkServer() {

            try {

                const data = await request({
                    method: "GET"
                });

                if (data.ready === true) {
                    setServerStatus("● Server faol", true);
                } else {
                    setServerStatus("● Server tayyor emas", false);
                }

            } catch {

                setServerStatus("● Server ulanmagan", false);

            }
        }

        // Xabar chiqarish

        function showMessage(message, type = "info") {

            output.replaceChildren();

            const box = document.createElement("div");

            box.style.padding = "16px";
            box.style.borderRadius = "10px";
            box.style.overflowWrap = "anywhere";

            if (type === "error") {
                box.style.background = "#ef444415";
                box.style.color = "var(--danger)";
            } else if (type === "success") {
                box.style.background = "#22c55e15";
                box.style.color = "var(--success)";
            } else {
                box.style.background = "var(--surface-hover)";
                box.style.color = "var(--muted)";
            }

            box.textContent = message;

            output.appendChild(box);
        }

        // SQL qiymatlarini ko‘rsatish

        function formatValue(value) {

            if (value === null) {
                return "NULL";
            }

            if (value === undefined) {
                return "";
            }

            if (typeof value === "object") {
                return JSON.stringify(value);
            }

            return String(value);
        }

        // Natija jadvalini yaratish

        function createTable(columns, rows) {

            const wrapper = document.createElement("div");
            wrapper.className = "table-wrapper";

            const table = document.createElement("table");

            const thead = document.createElement("thead");
            const headerRow = document.createElement("tr");

            const names = columns.map(column => {

                if (typeof column === "string") {
                    return column;
                }

                return String(column.name || "");

            });

            names.forEach(name => {

                const th = document.createElement("th");
                th.textContent = name;
                headerRow.appendChild(th);

            });

            thead.appendChild(headerRow);
            table.appendChild(thead);

            const tbody = document.createElement("tbody");

            rows.forEach(row => {

                const tr = document.createElement("tr");

                names.forEach((name, index) => {

                    const td = document.createElement("td");

                    const value = Array.isArray(row)
                        ? row[index]
                        : row[name];

                    td.textContent = formatValue(value);

                    tr.appendChild(td);

                });

                tbody.appendChild(tr);

            });

            table.appendChild(tbody);
            wrapper.appendChild(table);

            return wrapper;
        }

        // Barcha natijalarni chiqarish

        function renderResults(results) {

            output.replaceChildren();

            const success = document.createElement("p");

            success.textContent = "✓ SQL muvaffaqiyatli bajarildi.";
            success.style.color = "var(--success)";
            success.style.fontWeight = "bold";

            output.appendChild(success);

            if (!Array.isArray(results) || !results.length) {

                const message = document.createElement("p");

                message.textContent = "Natija mavjud emas.";

                output.appendChild(message);

                return;
            }

            results.forEach((result, index) => {

                const section = document.createElement("section");

                section.style.marginBottom = "20px";
                section.style.padding = "12px";
                section.style.border = "1px solid var(--border)";
                section.style.borderRadius = "10px";

                const title = document.createElement("h3");

                title.textContent = `Natija ${index + 1}`;
                title.style.fontSize = "15px";

                section.appendChild(title);

                if (
                    Array.isArray(result.columns) &&
                    Array.isArray(result.rows)
                ) {

                    const count = document.createElement("p");

                    count.textContent =
                        `${result.rows.length} ta yozuv ko‘rsatildi`;

                    count.className = "muted";

                    section.appendChild(count);

                    section.appendChild(
                        createTable(result.columns, result.rows)
                    );

                } else {

                    const message = document.createElement("p");

                    message.textContent =
                        result.message || "Buyruq bajarildi.";

                    message.style.color = "var(--success)";

                    section.appendChild(message);

                    if (typeof result.affectedRows === "number") {

                        const affected = document.createElement("p");

                        affected.textContent =
                            `Ta’sirlangan yozuvlar: ${result.affectedRows}`;

                        section.appendChild(affected);

                    }

                }

                output.appendChild(section);

            });
        }

        // SQL kodini ishga tushirish

        async function runSQL() {

            if (running) {
                return;
            }

            const sql = editor.value.trim();

            if (!sql) {

                showMessage(
                    "Avval SQL kodini yozing.",
                    "error"
                );

                editor.focus();

                return;
            }

            if (sql.length > MAX_SQL_LENGTH) {

                showMessage(
                    "SQL kodi 20 000 belgidan oshmasligi kerak.",
                    "error"
                );

                return;
            }

            running = true;

            runButton.disabled = true;
            runButton.textContent = "⏳ Bajarilmoqda...";

            executionTime.textContent = "Vaqt: —";

            showMessage("SQL serverga yuborilmoqda...");

            const start = performance.now();

            try {

                const data = await request({

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        sql: sql
                    })

                });

                if (data.ok !== true) {

                    throw new Error(
                        data.error ||
                        data.message ||
                        "SQL bajarilmadi."
                    );

                }

                setServerStatus("● Server faol", true);

                renderResults(data.results);

            } catch (error) {

                let message;

                if (error.name === "AbortError") {

                    message =
                        "So‘rov vaqti tugadi. Qayta urinib ko‘ring.";

                } else if (error instanceof TypeError) {

                    message =
                        "MySQL serveriga ulanib bo‘lmadi.";

                } else {

                    message = error.message ||
                        "Noma’lum xatolik yuz berdi.";

                }

                showMessage(
                    "SQL bajarilmadi.\n\n" + message,
                    "error"
                );

                checkServer();

            } finally {

                const elapsed = performance.now() - start;

                executionTime.textContent =
                    `So‘rov vaqti: ${(elapsed / 1000).toFixed(2)} s`;

                running = false;

                runButton.disabled = false;
                runButton.textContent =
                    "▶ Ishga tushirish (Run)";

            }
        }

        // Run tugmasi

        runButton.addEventListener("click", runSQL);

        // Tozalash

        clearButton.addEventListener("click", () => {

            editor.value = "";

            executionTime.textContent = "Vaqt: —";

            showMessage("Yangi SQL kodini yozing.");

            editor.focus();

        });

        // Namuna kod

        exampleButton.addEventListener("click", () => {

            editor.value = EXAMPLE_SQL;

            window.MySQLStudio.showToast(
                "Namuna kod yuklandi."
            );

        });

        // Nusxalash

        copyButton.addEventListener("click", () => {

            window.MySQLStudio.copyCode(editor.value);

        });

        // SQL faylini yuklash

        downloadButton.addEventListener("click", () => {

            window.MySQLStudio.downloadSQL(
                editor.value,
                "mysql-studio.sql"
            );

        });

        // Kod tekshiruvchiga yuborish

        checkButton.addEventListener("click", () => {

            if (!editor.value.trim()) {

                window.MySQLStudio.showToast(
                    "Avval SQL kodini yozing.",
                    "error"
                );

                return;
            }

            try {

                sessionStorage.setItem(
                    "mysql-studio-check",
                    editor.value
                );

                window.location.href = "checker.html";

            } catch {

                window.MySQLStudio.showToast(
                    "Kodni yuborib bo‘lmadi.",
                    "error"
                );

            }
        });

        // Ctrl + Enter orqali bajarish

        editor.addEventListener("keydown", event => {

            if (
                (event.ctrlKey || event.metaKey) &&
                event.key === "Enter"
            ) {

                event.preventDefault();

                runSQL();

            }

        });

        checkServer();

    });

})();
