
"use strict";

(() => {

const $ = id => document.getElementById(id);

const corrections = {
    SELEC: "SELECT",
    SELCT: "SELECT",
    SLECT: "SELECT",
    FORM: "FROM",
    FOM: "FROM",
    WERHE: "WHERE",
    WHER: "WHERE",
    CRAETE: "CREATE",
    CREAT: "CREATE",
    TABEL: "TABLE",
    TALBE: "TABLE",
    INSRT: "INSERT",
    INSET: "INSERT",
    VAULES: "VALUES",
    VALUSE: "VALUES",
    UPDTE: "UPDATE",
    DELTE: "DELETE",
    DELET: "DELETE",
    VARCAHR: "VARCHAR",
    VARCHER: "VARCHAR",
    PRIMAY: "PRIMARY",
    FORIEGN: "FOREIGN",
    DISTNCT: "DISTINCT",
    LIMT: "LIMIT",
    COMMITT: "COMMIT"
};

function tokenize(sql) {
    const pattern = /--(?=\s)[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:\\[\s\S]|''|[^'\\])*'|"(?:\\[\s\S]|""|[^"\\])*"|`(?:``|[^`])*`|[a-zA-Z_][a-zA-Z0-9_$]*|\s+|[\s\S]/g;

    return sql.match(pattern) || [];
}

function isProtected(token) {
    return /^['"`#]/.test(token) ||
        token.startsWith("--") ||
        token.startsWith("/*");
}

function analyze(sql) {

    const issues = [];
    const tokens = tokenize(sql);

    function add(type, title, description) {
        issues.push({type, title, description});
    }

    let depth = 0;
    let invalidParentheses = false;

    tokens.forEach(token => {

        if (isProtected(token)) return;

        if (token === "(") depth++;

        if (token === ")") {
            depth--;

            if (depth < 0) {
                invalidParentheses = true;
            }
        }
    });

    if (depth !== 0 || invalidParentheses) {
        add(
            "error",
            "Qavslar mos emas",
            "Ochilgan va yopilgan qavslarni tekshiring."
        );
    }

    const significant = tokens.filter(token =>
        token.trim() &&
        !token.startsWith("--") &&
        !token.startsWith("#") &&
        !token.startsWith("/*")
    );

    if (significant.length &&
        significant[significant.length - 1] !== ";") {

        add(
            "warning",
            "Nuqtali vergul mavjud emas",
            "SQL skriptini yakunlash uchun ; belgisi tavsiya etiladi."
        );
    }

    const statements = [];
    let current = [];

    tokens.forEach(token => {
        if (token === ";") {
            statements.push(current);
            current = [];
        } else {
            current.push(token);
        }
    });

    if (current.length) statements.push(current);

    statements.forEach(statement => {

        const words = statement.filter(token =>
            token.trim() &&
            !token.startsWith("--") &&
            !token.startsWith("#") &&
            !token.startsWith("/*")
        );

        if (!words.length) return;

        const first = words[0].toUpperCase();

        const upper = words.map(word =>
            isProtected(word) ? "" : word.toUpperCase()
        );

        if (
            (first === "UPDATE" || first === "DELETE") &&
            !upper.includes("WHERE")
        ) {
            add(
                "warning",
                "WHERE sharti mavjud emas",
                "Buyruq barcha yozuvlarga ta’sir qilishi mumkin. Bu har doim sintaksis xatosi emas."
            );
        }

        if (
            first === "SELECT" &&
            upper[1] === "FROM"
        ) {
            add(
                "error",
                "SELECT ustunlari ko‘rsatilmagan",
                "SELECT va FROM orasida ustun nomi yoki * belgisi kerak."
            );
        }

        if (
            first === "UPDATE" &&
            !upper.includes("SET")
        ) {
            add(
                "error",
                "SET buyrug‘i mavjud emas",
                "UPDATE buyrug‘ida yangi qiymatlar SET orqali belgilanadi."
            );
        }

        if (
            first === "DELETE" &&
            !upper.includes("FROM")
        ) {
            add(
                "error",
                "FROM buyrug‘i mavjud emas",
                "DELETE FROM jadval shaklini tekshiring."
            );
        }
    });

    const corrected = tokens.map(token => {

        if (isProtected(token)) return token;

        const replacement =
            corrections[token.toUpperCase()];

        if (
            /^[a-zA-Z_][a-zA-Z0-9_$]*$/.test(token) &&
            replacement
        ) {
            add(
                "warning",
                "Ehtimoliy imlo xatosi: " + token,
                replacement + " bo‘lishi mumkin. Agar bu ustun yoki jadval nomi bo‘lsa, asl nomni saqlang."
            );

            return replacement;
        }

        return token;

    }).join("");

    return {
        issues,
        corrected
    };
}

function showResults(issues) {

    const output = $("check-results");

    output.replaceChildren();

    if (!issues.length) {

        const item = document.createElement("div");

        item.className = "check-item check-success";

        item.textContent =
            "Ma’lum qoidalar bo‘yicha xato topilmadi. Bu kod to‘liq to‘g‘ri ekanini kafolatlamaydi.";

        output.appendChild(item);

        return;
    }

    issues.forEach(issue => {

        const item = document.createElement("div");

        item.className = "check-item";

        if (issue.type === "error") {
            item.classList.add("check-error");
        }

        const title = document.createElement("strong");
        title.textContent = issue.title;

        const description = document.createElement("p");
        description.textContent = issue.description;

        item.append(title, description);
        output.appendChild(item);
    });
}

function checkCode() {

    const sql = $("source-code").value;

    if (!sql.trim()) {
        MySQLStudio.showToast(
            "Avval SQL kodini yozing.",
            "error"
        );

        return;
    }

    if (sql.length > 20000) {
        MySQLStudio.showToast(
            "SQL kodi juda uzun.",
            "error"
        );

        return;
    }

    const result = analyze(sql);

    $("fixed-code").value = result.corrected;

    showResults(result.issues);
}

document.addEventListener("DOMContentLoaded", () => {

    try {
        const imported = sessionStorage.getItem(
            "mysql-studio-check"
        );

        if (imported) {
            $("source-code").value = imported;

            sessionStorage.removeItem(
                "mysql-studio-check"
            );

            checkCode();
        }

    } catch {
        // Brauzer xotirasi mavjud bo‘lmasa
    }

    $("analyze-code").addEventListener(
        "click",
        checkCode
    );

    $("clear-source").addEventListener("click", () => {
        $("source-code").value = "";
        $("fixed-code").value = "";

        $("check-results").textContent =
            "Kod hali tekshirilmagan.";
    });

    $("load-example").addEventListener("click", () => {

        $("source-code").value =
            "SELEC * FORM talabalar WERHE id = 1;";

        checkCode();
    });

    $("copy-fixed").addEventListener("click", () => {
        MySQLStudio.copyCode($("fixed-code").value);
    });

    $("download-fixed").addEventListener("click", () => {

        MySQLStudio.downloadSQL(
            $("fixed-code").value,
            "tuzatilgan.sql"
        );
    });

    $("run-fixed").addEventListener("click", () => {

        const sql = $("fixed-code").value;

        if (!sql.trim()) {
            MySQLStudio.showToast(
                "Avval kodni tekshiring.",
                "error"
            );

            return;
        }

        try {
            sessionStorage.setItem(
                "mysql-studio-code",
                sql
            );

            location.href = "compiler.html";

        } catch {
            MySQLStudio.showToast(
                "Kodni yuborib bo‘lmadi.",
                "error"
            );
        }
    });

});

})();
