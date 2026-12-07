
"use strict";

(() => {
const commands = [];

function add(name, category, description, syntax, example, explanation, note) {
    commands.push({name, category, description, syntax, example, explanation, note});
}

add("CREATE DATABASE","DDL","Yangi baza yaratadi.","CREATE DATABASE baza;","CREATE DATABASE maktab;","Maktab bazasi yaratiladi.","IF NOT EXISTS ishlatish mumkin.");

add("CREATE TABLE","DDL","Yangi jadval yaratadi.","CREATE TABLE jadval (ustun tur);","CREATE TABLE talabalar (\n id INT PRIMARY KEY,\n ism VARCHAR(50),\n yosh INT\n);","Uchta ustunli jadval yaratiladi.","Ustunlarning turi ko‘rsatilishi kerak.");

add("ALTER TABLE","DDL","Jadval tuzilishini o‘zgartiradi.","ALTER TABLE jadval ADD ustun tur;","ALTER TABLE talabalar ADD telefon VARCHAR(20);","Telefon ustuni qo‘shiladi.","MODIFY va DROP COLUMN ham mavjud.");

add("DROP TABLE","DDL","Jadvalni o‘chiradi.","DROP TABLE jadval;","DROP TABLE talabalar;","Jadval butunlay o‘chiriladi.","Ma’lumotlar yo‘qoladi.");

add("TRUNCATE TABLE","DDL","Jadvalni bo‘shatadi.","TRUNCATE TABLE jadval;","TRUNCATE TABLE talabalar;","Barcha yozuvlar o‘chiriladi.","Jadval tuzilishi saqlanadi.");

add("INSERT INTO","DML","Yangi yozuv qo‘shadi.","INSERT INTO jadval (ustun) VALUES (qiymat);","INSERT INTO talabalar (id, ism, yosh) VALUES (1, 'Ali', 18);","Yangi talaba qo‘shiladi.","Qiymatlar ustun turiga mos bo‘lsin.");

add("UPDATE","DML","Ma’lumotni yangilaydi.","UPDATE jadval SET ustun = qiymat WHERE shart;","UPDATE talabalar SET yosh = 19 WHERE id = 1;","Talabaning yoshi yangilanadi.","WHERE bo‘lmasa barcha yozuvlar yangilanadi.");

add("DELETE","DML","Yozuvlarni o‘chiradi.","DELETE FROM jadval WHERE shart;","DELETE FROM talabalar WHERE id = 1;","Bitta talaba o‘chiriladi.","WHERE bo‘lmasa barcha yozuvlar o‘chiriladi.");

add("SELECT","DQL","Ma’lumotlarni chiqaradi.","SELECT ustun FROM jadval;","SELECT ism, yosh FROM talabalar;","Ism va yosh chiqariladi.","SELECT * barcha ustunlarni oladi.");

add("WHERE","DQL","Shart bo‘yicha filtrlaydi.","SELECT * FROM jadval WHERE shart;","SELECT * FROM talabalar WHERE yosh >= 18;","Yoshi 18 dan kam bo‘lmagan talabalar olinadi.","Shart to‘g‘ri yozilishi kerak.");

add("DISTINCT","DQL","Takroriy natijalarni olib tashlaydi.","SELECT DISTINCT ustun FROM jadval;","SELECT DISTINCT yosh FROM talabalar;","Har bir yosh bir marta chiqariladi.","Asl jadval o‘zgarmaydi.");

add("ORDER BY","DQL","Natijalarni tartiblaydi.","SELECT * FROM jadval ORDER BY ustun;","SELECT * FROM talabalar ORDER BY yosh DESC;","Yosh kamayish tartibida chiqariladi.","ASC o‘sish, DESC kamayish.");

add("GROUP BY","DQL","Natijalarni guruhlaydi.","SELECT ustun, COUNT(*) FROM jadval GROUP BY ustun;","SELECT yosh, COUNT(*) FROM talabalar GROUP BY yosh;","Har bir yoshdagi talabalar soni olinadi.","Agregat funksiyalar bilan ishlatiladi.");

add("HAVING","DQL","Guruhlarni filtrlaydi.","SELECT ustun FROM jadval GROUP BY ustun HAVING shart;","SELECT yosh, COUNT(*) FROM talabalar GROUP BY yosh HAVING COUNT(*) > 1;","Bittadan ko‘p yozuvli guruhlar olinadi.","WHERE yozuvlarni, HAVING guruhlarni filtrlaydi.");

add("LIMIT","DQL","Natijalar sonini cheklaydi.","SELECT * FROM jadval LIMIT son;","SELECT * FROM talabalar ORDER BY id LIMIT 5;","Beshta yozuv chiqariladi.","Aniq tartib uchun ORDER BY ishlating.");

add("INNER JOIN","JOIN","Mos yozuvlarni birlashtiradi.","SELECT * FROM a INNER JOIN b ON a.id = b.id;","SELECT talabalar.ism, baholar.baho FROM talabalar INNER JOIN baholar ON talabalar.id = baholar.talaba_id;","Talabalar va baholari birlashtiriladi.","Faqat mos yozuvlar olinadi.");

add("LEFT JOIN","JOIN","Chap jadvalning barcha yozuvlarini oladi.","SELECT * FROM a LEFT JOIN b ON a.id = b.id;","SELECT * FROM talabalar LEFT JOIN baholar ON talabalar.id = baholar.talaba_id;","Bahosi yo‘q talabalar ham chiqadi.","Mos qiymat bo‘lmasa NULL chiqadi.");

add("RIGHT JOIN","JOIN","O‘ng jadvalning barcha yozuvlarini oladi.","SELECT * FROM a RIGHT JOIN b ON a.id = b.id;","SELECT * FROM talabalar RIGHT JOIN baholar ON talabalar.id = baholar.talaba_id;","Barcha baholar chiqariladi.","Mos qiymat bo‘lmasa NULL chiqadi.");

add("CROSS JOIN","JOIN","Barcha kombinatsiyalarni yaratadi.","SELECT * FROM a CROSS JOIN b;","SELECT * FROM talabalar CROSS JOIN fanlar;","Har bir talaba har bir fan bilan birlashtiriladi.","Natijalar soni katta bo‘lishi mumkin.");

add("COUNT()","FUNCTION","Yozuvlarni hisoblaydi.","SELECT COUNT(*) FROM jadval;","SELECT COUNT(*) FROM talabalar;","Talabalar soni chiqadi.","COUNT(ustun) NULL qiymatlarni hisoblamaydi.");

add("SUM()","FUNCTION","Yig‘indini hisoblaydi.","SELECT SUM(ustun) FROM jadval;","SELECT SUM(yosh) FROM talabalar;","Yoshlar yig‘indisi chiqadi.","Sonli ustunlarda ishlatiladi.");

add("AVG()","FUNCTION","O‘rtacha qiymatni hisoblaydi.","SELECT AVG(ustun) FROM jadval;","SELECT AVG(yosh) FROM talabalar;","O‘rtacha yosh chiqadi.","NULL qiymatlar hisoblanmaydi.");

add("MIN()","FUNCTION","Eng kichik qiymatni topadi.","SELECT MIN(ustun) FROM jadval;","SELECT MIN(yosh) FROM talabalar;","Eng kichik yosh chiqadi.","Sana va matnda ham ishlaydi.");

add("MAX()","FUNCTION","Eng katta qiymatni topadi.","SELECT MAX(ustun) FROM jadval;","SELECT MAX(yosh) FROM talabalar;","Eng katta yosh chiqadi.","Sana va matnda ham ishlaydi.");

add("CONCAT()","FUNCTION","Matnlarni birlashtiradi.","SELECT CONCAT(matn1, matn2);","SELECT CONCAT('MySQL', ' Studio');","MySQL Studio natijasi chiqadi.","NULL argument natijani NULL qiladi.");

add("UPPER()","FUNCTION","Katta harflarga aylantiradi.","SELECT UPPER(matn);","SELECT UPPER('mysql');","MYSQL natijasi chiqadi.","Asl ma’lumot o‘zgarmaydi.");

add("LOWER()","FUNCTION","Kichik harflarga aylantiradi.","SELECT LOWER(matn);","SELECT LOWER('MYSQL');","mysql natijasi chiqadi.","Matnlar bilan ishlaydi.");

add("NOW()","FUNCTION","Joriy sana va vaqtni qaytaradi.","SELECT NOW();","SELECT NOW();","Serverdagi joriy vaqt chiqadi.","Vaqt zonasi sozlamasiga bog‘liq.");

add("ROUND()","FUNCTION","Sonni yaxlitlaydi.","SELECT ROUND(son, xona);","SELECT ROUND(12.567, 2);","12.57 natijasi chiqadi.","Ikkinchi argument kasr xonalarini belgilaydi.");

add("AND","OPERATOR","Barcha shartlarni tekshiradi.","WHERE shart1 AND shart2","SELECT * FROM talabalar WHERE yosh >= 18 AND yosh <= 25;","Ikkala shartga mos yozuvlar olinadi.","Ikkala shart ham rost bo‘lishi kerak.");

add("OR","OPERATOR","Kamida bitta shartni tekshiradi.","WHERE shart1 OR shart2","SELECT * FROM talabalar WHERE yosh = 18 OR yosh = 20;","Ikki yoshdan biriga mos yozuvlar olinadi.","Kamida bitta shart rost bo‘lsin.");

add("NOT","OPERATOR","Shartni inkor qiladi.","WHERE NOT shart","SELECT * FROM talabalar WHERE NOT yosh = 18;","18 yoshga teng bo‘lmaganlar olinadi.","NULL qiymat alohida tekshiriladi.");

add("IN","OPERATOR","Ro‘yxatdagi qiymatlarni tekshiradi.","WHERE ustun IN (qiymatlar)","SELECT * FROM talabalar WHERE yosh IN (18, 19, 20);","Ko‘rsatilgan yoshlar tanlanadi.","Bir nechta OR o‘rnida ishlatilishi mumkin.");

add("BETWEEN","OPERATOR","Oraliqni tekshiradi.","WHERE ustun BETWEEN a AND b","SELECT * FROM talabalar WHERE yosh BETWEEN 18 AND 25;","18–25 yoshdagilar olinadi.","Chegaralar ham hisobga olinadi.");

add("LIKE","OPERATOR","Matn andozasini qidiradi.","WHERE ustun LIKE andoza","SELECT * FROM talabalar WHERE ism LIKE 'A%';","A harfidan boshlanuvchi ismlar olinadi.","% istalgan uzunlikdagi matnni bildiradi.");

add("IS NULL","OPERATOR","NULL qiymatni tekshiradi.","WHERE ustun IS NULL","SELECT * FROM talabalar WHERE yosh IS NULL;","Yoshi belgilanmagan yozuvlar olinadi.","= NULL ishlatilmaydi.");

add("INT","TYPE","Butun son turi.","ustun INT","CREATE TABLE sonlar (son INT);","Butun son saqlanadi.","Kasr sonlar uchun DECIMAL ishlating.");

add("VARCHAR","TYPE","O‘zgaruvchan uzunlikdagi matn.","ustun VARCHAR(uzunlik)","CREATE TABLE odamlar (ism VARCHAR(50));","50 belgigacha matn saqlanadi.","Uzunlik belgilanishi kerak.");

add("TEXT","TYPE","Uzun matn saqlaydi.","ustun TEXT","CREATE TABLE maqolalar (matn TEXT);","Maqola matni saqlanadi.","Hajm chegarasi mavjud.");

add("DATE","TYPE","Sana saqlaydi.","ustun DATE","CREATE TABLE tadbirlar (sana DATE);","Yil, oy va kun saqlanadi.","YYYY-MM-DD formatidan foydalaning.");

add("DECIMAL","TYPE","Aniq kasr son saqlaydi.","ustun DECIMAL(p,s)","CREATE TABLE mahsulotlar (narx DECIMAL(10,2));","Narx ikki kasr xonasida saqlanadi.","Pul qiymatlari uchun foydali.");

add("PRIMARY KEY","CONSTRAINT","Yozuvning noyob kaliti.","ustun INT PRIMARY KEY","CREATE TABLE talabalar (id INT PRIMARY KEY);","ID takrorlanmaydi.","NULL bo‘lishi mumkin emas.");

add("FOREIGN KEY","CONSTRAINT","Jadvallarni kalit orqali bog‘laydi.","FOREIGN KEY (ustun) REFERENCES jadval(id)","CREATE TABLE baholar (talaba_id INT, FOREIGN KEY (talaba_id) REFERENCES talabalar(id));","Baholar talabalar bilan bog‘lanadi.","Asosiy jadval avval mavjud bo‘lishi kerak.");

add("UNIQUE","CONSTRAINT","Takroriy qiymatlarni cheklaydi.","ustun tur UNIQUE","CREATE TABLE odamlar (email VARCHAR(100) UNIQUE);","Email takrorlanmaydi.","MySQL bir nechta NULL qiymatga ruxsat beradi.");

add("NOT NULL","CONSTRAINT","NULL qiymatni taqiqlaydi.","ustun tur NOT NULL","CREATE TABLE odamlar (ism VARCHAR(50) NOT NULL);","Ism NULL bo‘la olmaydi.","Bo‘sh matn NULL bilan bir xil emas.");

add("DEFAULT","CONSTRAINT","Standart qiymat belgilaydi.","ustun tur DEFAULT qiymat","CREATE TABLE odamlar (yosh INT DEFAULT 18);","Qiymat berilmasa 18 ishlatiladi.","Standart qiymat ustun turiga mos bo‘lsin.");

add("AUTO_INCREMENT","CONSTRAINT","Sonni avtomatik oshiradi.","ustun INT AUTO_INCREMENT PRIMARY KEY","CREATE TABLE odamlar (id INT AUTO_INCREMENT PRIMARY KEY);","ID avtomatik beriladi.","Qiymatlar orasida uzilish bo‘lishi mumkin.");

add("GRANT","DCL","Ruxsat beradi.","GRANT ruxsat ON baza.jadval TO foydalanuvchi;","GRANT SELECT ON maktab.* TO 'talaba'@'localhost';","O‘qish ruxsati beriladi.","Administrator huquqi talab qilinishi mumkin.");

add("REVOKE","DCL","Ruxsatni bekor qiladi.","REVOKE ruxsat ON baza.jadval FROM foydalanuvchi;","REVOKE SELECT ON maktab.* FROM 'talaba'@'localhost';","O‘qish ruxsati bekor qilinadi.","Tegishli huquq talab qilinadi.");

add("START TRANSACTION","TCL","Tranzaksiyani boshlaydi.","START TRANSACTION;","START TRANSACTION;\nUPDATE talabalar SET yosh = 20 WHERE id = 1;\nCOMMIT;","Amallar tranzaksiyada bajariladi.","InnoDB kabi tranzaksiyali tizim kerak.");

add("COMMIT","TCL","O‘zgarishlarni tasdiqlaydi.","COMMIT;","COMMIT;","Tranzaksiya tasdiqlanadi.","Tasdiqlangan amal oddiy ROLLBACK bilan qaytarilmaydi.");

add("ROLLBACK","TCL","Tasdiqlanmagan o‘zgarishlarni qaytaradi.","ROLLBACK;","ROLLBACK;","Tranzaksiya bekor qilinadi.","DDL amallari avtomatik COMMIT qilishi mumkin.");

add("SAVEPOINT","TCL","Tranzaksiyada qaytish nuqtasini yaratadi.","SAVEPOINT nom;","START TRANSACTION;\nSAVEPOINT nuqta;\nROLLBACK TO SAVEPOINT nuqta;\nCOMMIT;","Belgilangan nuqtaga qaytish mumkin.","Faol tranzaksiyada ishlatiladi.");

add("CREATE VIEW","ADVANCED","Virtual jadval yaratadi.","CREATE VIEW nom AS SELECT ...;","CREATE VIEW katta_yosh AS SELECT * FROM talabalar WHERE yosh >= 18;","So‘rov asosida ko‘rinish yaratiladi.","Asl jadval mavjud bo‘lishi kerak.");

add("CREATE INDEX","ADVANCED","Qidiruv indeksini yaratadi.","CREATE INDEX nom ON jadval(ustun);","CREATE INDEX ism_indeks ON talabalar(ism);","Ism bo‘yicha qidiruv tezlashishi mumkin.","Indeks qo‘shimcha joy egallaydi.");

add("UNION","ADVANCED","So‘rov natijalarini birlashtiradi.","SELECT ustun FROM a UNION SELECT ustun FROM b;","SELECT ism FROM talabalar UNION SELECT ism FROM oqituvchilar;","Ikki natija birlashtiriladi.","Ustunlar soni mos bo‘lishi kerak.");

const $ = id => document.getElementById(id);

let selected = null;

function display(item) {
    selected = item;

    $("command-category").textContent = item.category;
    $("command-title").textContent = item.name;
    $("command-description").textContent = item.description;
    $("command-syntax").textContent = item.syntax;
    $("command-example").textContent = item.example;
    $("command-explanation").textContent = item.explanation;
    $("command-note").textContent = item.note;

    document.querySelectorAll("#command-list button").forEach(btn => {
        btn.setAttribute("aria-pressed", String(btn.dataset.name === item.name));
    });
}

function render() {
    const query = $("library-search").value.trim().toLowerCase();
    const category = $("category-filter").value;

    const filtered = commands.filter(item => {
        const matchesCategory = category === "all" || item.category === category;
        const matchesQuery = [item.name, item.description, item.syntax, item.example].join(" ").toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
    });

    const list = $("command-list");
    list.replaceChildren();

    $("command-count").textContent = filtered.length + " ta buyruq topildi";

    filtered.forEach(item => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "btn btn-secondary";
        button.textContent = item.name;
        button.dataset.name = item.name;

        button.addEventListener("click", () => display(item));
        list.appendChild(button);
    });

    const actionIds = [
        "copy-syntax",
        "copy-example",
        "download-example",
        "open-compiler"
    ];

    actionIds.forEach(id => {
        $(id).disabled = filtered.length === 0;
    });

    if (filtered.length) {
        display(filtered.includes(selected) ? selected : filtered[0]);
    } else {
        selected = null;
        $("command-title").textContent = "Natija topilmadi";
        $("command-category").textContent = "Qidiruv";
        $("command-description").textContent = "Boshqa so‘z bilan qidiring.";

        ["command-syntax", "command-example", "command-explanation", "command-note"].forEach(id => {
            $(id).textContent = "";
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {

    $("library-search").addEventListener("input", render);
    $("category-filter").addEventListener("change", render);

    $("copy-syntax").addEventListener("click", () => {
        if (selected) MySQLStudio.copyCode(selected.syntax);
    });

    $("copy-example").addEventListener("click", () => {
        if (selected) MySQLStudio.copyCode(selected.example);
    });

    $("download-example").addEventListener("click", () => {
        if (selected) MySQLStudio.downloadSQL(selected.example, "misol.sql");
    });

    $("open-compiler").addEventListener("click", () => {
        if (!selected) return;

        try {
            sessionStorage.setItem("mysql-studio-code", selected.example);
            window.location.href = "compiler.html";
        } catch (error) {
            MySQLStudio.showToast("Kodni yuborib bo‘lmadi.", "error");
        }
    });

    render();
});

})();
