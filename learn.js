
"use strict";

(() => {

const $ = id => document.getElementById(id);

const lessons = [
    {
        title: "Ma’lumotlar bazasini yaratish",
        steps: [
            ["Baza yaratish buyrug‘ini tanlang.", "CREATE DATABASE", "CREATE TABLE", "SELECT", "CREATE DATABASE "],
            ["Baza nomini tanlang.", "maktab", "INT", "WHERE", "maktab"],
            ["Buyruqni yakunlang.", ";", ",", "(", ";"]
        ]
    },
    {
        title: "Yangi jadval yaratish",
        steps: [
            ["Jadval yaratish buyrug‘i?", "CREATE TABLE", "SELECT", "UPDATE", "CREATE TABLE "],
            ["Jadval nomini tanlang.", "{table}", "VARCHAR", "VALUES", "{table} "],
            ["Ustunlar ro‘yxatini oching.", "(", ")", ";", "(\n    "],
            ["Birinchi ustun nomi?", "id", "FROM", "WHERE", "id "],
            ["Butun son turini tanlang.", "INT", "DATE", "TEXT", "INT "],
            ["Asosiy kalitni belgilang.", "PRIMARY KEY", "ORDER BY", "SELECT", "PRIMARY KEY"],
            ["Ustunlarni ajrating.", ",", ";", ")", ",\n    "],
            ["Ikkinchi ustun nomi?", "ism", "DELETE", "FROM", "ism "],
            ["Matn turini tanlang.", "VARCHAR(50)", "INT", "DATE", "VARCHAR(50)"],
            ["Qavsni yoping.", ")", "(", ",", "\n)"],
            ["Buyruqni yakunlang.", ";", ",", "WHERE", ";"]
        ]
    },
    {
        title: "Ma’lumot qo‘shish",
        steps: [
            ["Ma’lumot qo‘shish buyrug‘i?", "INSERT INTO", "DELETE FROM", "SELECT", "INSERT INTO "],
            ["Jadvalni tanlang.", "{table}", "INT", "WHERE", "{table} "],
            ["Ustunlarni belgilang.", "(id, ism)", "(INT, DATE)", "PRIMARY KEY", "(id, ism)\n"],
            ["Qiymatlar buyrug‘i?", "VALUES", "FROM", "ORDER BY", "VALUES "],
            ["Qiymatlarni tanlang.", "(1, 'Ali')", "(INT, VARCHAR)", "WHERE", "(1, 'Ali')"],
            ["Buyruqni yakunlang.", ";", ",", "(", ";"]
        ]
    },
    {
        title: "Barcha ma’lumotlarni chiqarish",
        steps: [
            ["Ma’lumot olish buyrug‘i?", "SELECT", "UPDATE", "DROP", "SELECT "],
            ["Barcha ustunlarni tanlang.", "*", "INT", "VALUES", "* "],
            ["Jadvalni ko‘rsatish buyrug‘i?", "FROM", "SET", "INTO", "FROM "],
            ["Jadval nomini tanlang.", "{table}", "DATE", "VARCHAR", "{table}"],
            ["Buyruqni yakunlang.", ";", ",", "(", ";"]
        ]
    },
    {
        title: "Ma’lumotlarni filtrlash",
        steps: [
            ["So‘rovni boshlang.", "SELECT", "DELETE", "ALTER", "SELECT "],
            ["Barcha ustunlarni tanlang.", "*", "INT", "SET", "* "],
            ["Jadvalni ko‘rsating.", "FROM", "VALUES", "INTO", "FROM "],
            ["Jadval nomi?", "{table}", "TEXT", "DATE", "{table}\n"],
            ["Filtrlash buyrug‘i?", "WHERE", "CREATE", "DROP", "WHERE "],
            ["Shartni tanlang.", "id = 1", "VARCHAR(50)", "PRIMARY KEY", "id = 1"],
            ["Buyruqni yakunlang.", ";", ",", "(", ";"]
        ]
    },
    {
        title: "Ma’lumotni yangilash",
        steps: [
            ["Yangilash buyrug‘i?", "UPDATE", "SELECT", "CREATE", "UPDATE "],
            ["Jadval nomi?", "{table}", "INT", "DATE", "{table}\n"],
            ["Yangi qiymat belgilash buyrug‘i?", "SET", "FROM", "INTO", "SET "],
            ["Yangi qiymatni tanlang.", "ism = 'Vali'", "VARCHAR", "PRIMARY KEY", "ism = 'Vali'\n"],
            ["Kerakli yozuvni belgilang.", "WHERE", "CREATE", "VALUES", "WHERE "],
            ["Shartni tanlang.", "id = 1", "INT", "TEXT", "id = 1"],
            ["Buyruqni yakunlang.", ";", ",", "(", ";"]
        ]
    },
    {
        title: "Ma’lumotni o‘chirish",
        steps: [
            ["Yozuvni o‘chirish buyrug‘i?", "DELETE FROM", "DROP TABLE", "INSERT INTO", "DELETE FROM "],
            ["Jadval nomi?", "{table}", "INT", "VALUES", "{table}\n"],
            ["Faqat kerakli yozuvni tanlang.", "WHERE", "CREATE", "SET", "WHERE "],
            ["Shartni belgilang.", "id = 1", "VARCHAR", "DATE", "id = 1"],
            ["Buyruqni yakunlang.", ";", ",", "(", ";"]
        ]
    },
    {
        title: "Yozuvlar sonini hisoblash",
        steps: [
            ["So‘rovni boshlang.", "SELECT", "UPDATE", "DELETE", "SELECT "],
            ["Hisoblash funksiyasi?", "COUNT(*)", "SUM(*)", "MAX(*)", "COUNT(*) "],
            ["Jadvalni ko‘rsating.", "FROM", "INTO", "SET", "FROM "],
            ["Jadval nomi?", "{table}", "DATE", "INT", "{table}"],
            ["Buyruqni yakunlang.", ";", ",", "(", ";"]
        ]
    }
];

let lesson = lessons[0];
let step = 0;
let code = "";
let table = "talabalar";

function replaceTable(value) {
    return value.replaceAll("{table}", table);
}

function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function message(text, success) {
    $("lesson-message").textContent = text;
    $("lesson-message").style.color =
        success ? "#22c55e" : "#ef4444";
}

function render() {
    $("code-board").textContent = code;

    $("lesson-progress").value =
        step / lesson.steps.length * 100;

    $("lesson-progress-text").textContent =
        step + " / " + lesson.steps.length;

    const options = $("lesson-options");
    options.replaceChildren();

    if (step === lesson.steps.length) {
        $("lesson-question").textContent = "Dars yakunlandi!";
        message("SQL kodi muvaffaqiyatli yaratildi!", true);
        $("run-lesson").disabled = false;
        return;
    }

    $("run-lesson").disabled = true;

    const current = lesson.steps[step];

    $("lesson-question").textContent = current[0];

    const answers = shuffle([
        {text: current[1], correct: true},
        {text: current[2], correct: false},
        {text: current[3], correct: false}
    ]);

    answers.forEach(answer => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "btn btn-secondary";
        button.textContent = replaceTable(answer.text);

        button.addEventListener("click", () => {

            if (!answer.correct) {
                message("Noto‘g‘ri buyruq. Qayta urinib ko‘ring.", false);
                return;
            }

            code += replaceTable(current[4]);
            step++;

            message("To‘g‘ri!", true);
            render();
        });

        options.appendChild(button);
    });
}

function start() {
    const name = $("table-name").value.trim();

    if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(name)) {
        message("Jadval nomida lotin harflari, raqam va pastki chiziq ishlating. Raqam bilan boshlamang.", false);
        return;
    }

    table = "`" + name + "`";
    lesson = lessons[Number($("lesson-select").value)];
    step = 0;
    code = "";

    $("lesson-message").textContent = "";

    render();
}

function openCompiler(sql) {
    if (!sql.trim()) {
        MySQLStudio.showToast("Avval kod yozing.", "error");
        return;
    }

    try {
        sessionStorage.setItem("mysql-studio-code", sql);
        location.href = "compiler.html";
    } catch {
        MySQLStudio.showToast("Kodni yuborib bo‘lmadi.", "error");
    }
}

document.addEventListener("DOMContentLoaded", () => {

    lessons.forEach((item, index) => {
        const option = document.createElement("option");
        option.value = index;
        option.textContent = item.title;
        $("lesson-select").appendChild(option);
    });

    $("start-lesson").addEventListener("click", start);
    $("reset-lesson").addEventListener("click", start);

    $("copy-lesson").addEventListener("click", () => {
        MySQLStudio.copyCode(code);
    });

    $("download-lesson").addEventListener("click", () => {
        MySQLStudio.downloadSQL(code, "mashq.sql");
    });

    $("run-lesson").addEventListener("click", () => {
        openCompiler(code);
    });

    $("practice-run").addEventListener("click", () => {
        openCompiler($("practice-code").value);
    });

    $("lesson-select").value = "1";

    start();
});

})();
