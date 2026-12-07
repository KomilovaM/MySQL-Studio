
"use strict";

(() => {

const $ = id => document.getElementById(id);

const API_URL = "/.netlify/functions/mysql";

const example = `CREATE TABLE talabalar (
    id INT PRIMARY KEY,
    ism VARCHAR(50),
    yosh INT
);

INSERT INTO talabalar VALUES
    (1, 'Ali', 18),
    (2, 'Vali', 20),
    (3, 'Madina', 19);

SELECT * FROM talabalar;`;

function status(message, type = "normal") {
    const element = $("server-status");

    element.textContent = message;

    element.style.color =
        type === "error" ? "#ef4444" :
        type === "success" ? "#22c55e" :
        "var(--muted)";
}

function showMessage(message) {
    const output = $("result-output");
    output.replaceChildren();

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    output.appendChild(paragraph);
}

function renderTable(columns, rows) {
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";

    const table = document.createElement("table");
    table.className = "result-table";

    const head = document.createElement("thead");
    const headerRow = document.createElement("tr");

    columns.forEach(column => {
        const th = document.createElement("th");
        th.textContent = column;
        headerRow.appendChild(th);
    });

    head.appendChild(headerRow);
    table.appendChild(head);

    const body = document.createElement("tbody");

    rows.forEach(row => {
        const tr = document.createElement("tr");

        columns.forEach((column, index) => {
            const td = document.createElement("td");

            const value = Array.isArray(row)
                ? row[index]
                : row[column];

            td.textContent = value === null
                ? "NULL"
                : String(value ?? "");

            tr.appendChild(td);
        });

        body.appendChild(tr);
    });

    table.appendChild(body);
    wrapper.appendChild(table);

    return wrapper;
}

function renderResults(results) {
    const output = $("result-output");
    output.replaceChildren();

    results.forEach((result, index) => {
        const section = document.createElement("section");
        section.className = "panel stack";

        const title = document.createElement("h3");
        title.textContent = (index + 1) + "-natija";

        section.appendChild(title);

        if (Array.isArray(result.columns) &&
            Array.isArray(result.rows)) {

            section.appendChild(
                renderTable(result.columns, result.rows)
            );

            const count = document.createElement("p");
            count.textContent = result.rows.length + " ta yozuv";
            section.appendChild(count);

        } else {
            const message = document.createElement("p");

            message.textContent =
                result.message ||
                "Ta’sirlangan yozuvlar: " +
                (result.affectedRows ?? 0);

            section.appendChild(message);
        }

        output.appendChild(section);
    });

    if (!results.length) {
        showMessage("So‘rov bajarildi.");
    }
}

async function checkServer() {
    try {
        const response = await fetch(API_URL, {
            method: "GET",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error();
        }

        const data = await response.json();

        if (data.ready !== true) {
            throw new Error();
        }

        status("MySQL server ulangan.", "success");

    } catch {
        status("MySQL server hali ulanmagan.", "error");
    }
}

async function runCode() {
    const sql = $("sql-code").value.trim();

    if (!sql) {
        MySQLStudio.showToast("Avval SQL kodini yozing.", "error");
        return;
    }

    if (sql.length > 20000) {
        MySQLStudio.showToast("SQL kodi juda uzun.", "error");
        return;
    }

    const button = $("run-code");
    button.disabled = true;
    button.textContent = "Bajarilmoqda...";

    status("So‘rov serverga yuborilmoqda...");
    showMessage("Natija kutilmoqda...");
    $("execution-time").textContent = "";

    const started = performance.now();
    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 15000);

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ sql }),
            signal: controller.signal
        });

        const data = await response.json();

        if (!response.ok || data.ok !== true) {
            throw new Error(
                data.error || "SQL bajarilmadi."
            );
        }

        if (!Array.isArray(data.results)) {
            throw new Error("Server javobi noto‘g‘ri.");
        }

        renderResults(data.results);

        status("SQL muvaffaqiyatli bajarildi.", "success");

        $("execution-time").textContent =
            "Javob vaqti: " +
            Math.round(performance.now() - started) +
            " ms";

    } catch (error) {
        status("SQL bajarilmadi.", "error");

        showMessage(
            error.name === "AbortError"
                ? "So‘rov vaqti tugadi."
                : error instanceof SyntaxError
                ? "MySQL server ulanmagan yoki noto‘g‘ri javob berdi."
                : error.message || "Server bilan aloqa mavjud emas."
        );

    } finally {
        clearTimeout(timeout);
        button.disabled = false;
        button.textContent = "▶ Bajarish";
    }
}

document.addEventListener("DOMContentLoaded", () => {

    try {
        const imported = sessionStorage.getItem("mysql-studio-code");

        if (imported) {
            $("sql-code").value = imported;
            sessionStorage.removeItem("mysql-studio-code");
        }
    } catch {
        // Brauzer xotirasi mavjud bo‘lmasa
    }

    $("run-code").addEventListener("click", runCode);

    $("example-code").addEventListener("click", () => {
        $("sql-code").value = example;
    });

    $("clear-code").addEventListener("click", () => {
        $("sql-code").value = "";
        $("execution-time").textContent = "";
        showMessage("Muharrir tozalandi.");
    });

    $("copy-code").addEventListener("click", () => {
        MySQLStudio.copyCode($("sql-code").value);
    });

    $("download-code").addEventListener("click", () => {
        MySQLStudio.downloadSQL($("sql-code").value, "main.sql");
    });

    $("check-code").addEventListener("click", () => {
        const sql = $("sql-code").value;

        if (!sql.trim()) {
            MySQLStudio.showToast("Avval kod yozing.", "error");
            return;
        }

        try {
            sessionStorage.setItem("mysql-studio-check", sql);
            location.href = "checker.html";
        } catch {
            MySQLStudio.showToast("Kodni yuborib bo‘lmadi.", "error");
        }
    });

    $("sql-code").addEventListener("keydown", event => {
        if ((event.ctrlKey || event.metaKey) &&
            event.key === "Enter") {

            event.preventDefault();

            if (!$("run-code").disabled) {
                runCode();
            }
        }
    });

    checkServer();
});

})();
