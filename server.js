
"use strict";

const express = require("express");
const mysql = require("mysql2/promise");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const crypto = require("crypto");

const app = express();

const PORT = Number(process.env.PORT || 3000);
const MYSQL_URL = process.env.MYSQL_URL;
const API_SECRET = process.env.API_SECRET;

const MAX_SQL_LENGTH = 20000;
const MAX_ROWS = 200;
const MAX_CONCURRENT = 2;

let activeRequests = 0;

app.disable("x-powered-by");

app.use(helmet());

app.use(express.json({
    limit: "100kb"
}));

// Umumiy so‘rovlar cheklovi

app.use(rateLimit({
    keyGenerator: () => "mysql-studio",
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        ok: false,
        error: "So‘rovlar ko‘payib ketdi. Biroz kuting."
    }
}));

// API himoyasi

function verifySecret(req, res, next) {

    const secret = req.get("x-api-secret");

    if (!API_SECRET || !secret) {
        return res.status(401).json({
            ok: false,
            error: "Ruxsat berilmagan."
        });
    }

    const expected = Buffer.from(API_SECRET);
    const received = Buffer.from(secret);

    if (
        expected.length !== received.length ||
        !crypto.timingSafeEqual(expected, received)
    ) {
        return res.status(401).json({
            ok: false,
            error: "Ruxsat berilmagan."
        });
    }

    next();
}

// MySQL ulanish sozlamalari

function getConfig() {

    if (!MYSQL_URL) {
        const error = new Error("MySQL sozlanmagan.");
        error.code = "MYSQL_URL_MISSING";
        throw error;
    }

    const url = new URL(MYSQL_URL);

    if (url.protocol !== "mysql:") {
        const error = new Error("URL formati noto‘g‘ri.");
        error.code = "MYSQL_URL_INVALID";
        throw error;
    }

    return {
        host: url.hostname,
        port: Number(url.port || 3306),
        user: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        connectTimeout: 5000,
        serverPublicKey: Buffer.from(
    process.env.MYSQL_PUBLIC_KEY_BASE64,
    "base64"
).toString("utf8"),
        multipleStatements: false,
        dateStrings: true,
        supportBigNumbers: true,
        bigNumberStrings: true
    };
}

// Server holati

app.get("/", (req, res) => {

    res.json({
        name: "MySQL Studio API",
        status: "online"
    });

});

// MySQL holatini tekshirish

app.get("/api/mysql", verifySecret, async (req, res) => {

    let connection;

    try {

        connection = await mysql.createConnection(
            getConfig()
        );

        await connection.query({
            sql: "SELECT 1",
            timeout: 3000
        });

        console.log("MySQL connection successful");

        res.json({
            ready: true,
            engine: "MySQL"
        });

    } catch (error) {

        console.error(
            "MYSQL_CONNECTION_ERROR:",
            error.code || error.name || "UNKNOWN"
        );

        res.status(503).json({
            ready: false,
            error: "MySQL serveri tayyor emas."
        });

    } finally {

        if (connection) {
            connection.destroy();
        }

    }

});

// SQL buyruqlarini ajratish

function splitSQL(sql) {

    const statements = [];

    let current = "";
    let quote = null;
    let lineComment = false;
    let blockComment = false;

    for (let i = 0; i < sql.length; i++) {

        const ch = sql[i];
        const next = sql[i + 1];

        if (lineComment) {

            if (ch === "\n") {
                lineComment = false;
                current += " ";
            }

            continue;
        }

        if (blockComment) {

            if (ch === "*" && next === "/") {
                blockComment = false;
                current += " ";
                i++;
            }

            continue;
        }

        if (quote) {

            current += ch;

            if (ch === "\\" && quote !== "`") {

                if (next !== undefined) {
                    current += next;
                    i++;
                }

            } else if (ch === quote) {

                if (next === quote) {
                    current += next;
                    i++;
                } else {
                    quote = null;
                }

            }

            continue;
        }

        if (
            ch === "'" ||
            ch === '"' ||
            ch === "`"
        ) {
            quote = ch;
            current += ch;
            continue;
        }

        if (
            ch === "#" ||
            (
                ch === "-" &&
                next === "-" &&
                /\s/.test(sql[i + 2] || "")
            )
        ) {

            lineComment = true;

            if (ch === "-") {
                i++;
            }

            continue;
        }

        if (ch === "/" && next === "*") {

            if (sql[i + 2] === "!") {
                throw new Error(
                    "Maxsus SQL izohlariga ruxsat berilmagan."
                );
            }

            blockComment = true;
            i++;
            continue;
        }

        if (ch === ";") {

            if (current.trim()) {
                statements.push(current.trim());
            }

            current = "";

        } else {

            current += ch;

        }

    }

    if (quote || blockComment) {
        throw new Error(
            "Yopilmagan qo‘shtirnoq yoki izoh mavjud."
        );
    }

    if (current.trim()) {
        statements.push(current.trim());
    }

    return statements;
}

// SQL buyruqlarini tekshirish

function validateSQL(statement) {

    const allowed =
        /^(SELECT|INSERT|UPDATE|DELETE|CREATE\s+TABLE|ALTER\s+TABLE|DROP\s+TABLE|TRUNCATE\s+TABLE|SHOW\s+TABLES|DESCRIBE|DESC|EXPLAIN)\b/i;

    if (!allowed.test(statement)) {

        throw new Error(
            "Bu buyruq mashq muhitida ruxsat etilmagan."
        );

    }

    const restricted =
        /\b(SLEEP|BENCHMARK|GET_LOCK|RELEASE_LOCK|LOAD_FILE|INTO\s+OUTFILE|INTO\s+DUMPFILE)\b/i;

    if (restricted.test(statement)) {

        throw new Error(
            "Bu funksiya xavfsizlik sababli cheklangan."
        );

    }

}

// MySQL xatolarini tarjima qilish

function translateError(error) {

    const messages = {

        ER_PARSE_ERROR:
            "SQL sintaksisida xatolik mavjud.",

        ER_NO_SUCH_TABLE:
            "Ko‘rsatilgan jadval mavjud emas.",

        ER_TABLE_EXISTS_ERROR:
            "Bunday jadval allaqachon mavjud.",

        ER_BAD_FIELD_ERROR:
            "Ko‘rsatilgan ustun mavjud emas.",

        ER_DUP_ENTRY:
            "Takrorlangan qiymat mavjud.",

        ER_WRONG_VALUE_COUNT_ON_ROW:
            "Qiymatlar soni ustunlar soniga mos emas.",

        ER_BAD_NULL_ERROR:
            "Bu ustunga NULL qiymat berib bo‘lmaydi.",

        ER_DATA_TOO_LONG:
            "Kiritilgan qiymat juda uzun.",

        ER_QUERY_TIMEOUT:
            "SQL bajarish vaqti tugadi.",

        ER_QUERY_INTERRUPTED:
            "SQL bajarilishi to‘xtatildi.",

        PROTOCOL_SEQUENCE_TIMEOUT:
            "SQL bajarish vaqti tugadi.",

        ER_TABLEACCESS_DENIED_ERROR:
            "Bu jadvalga murojaat qilish taqiqlangan.",

        ER_DBACCESS_DENIED_ERROR:
            "Bu bazaga murojaat qilish taqiqlangan.",

        ER_ACCESS_DENIED_ERROR:
            "MySQL ulanishida ruxsat xatosi.",

        ECONNREFUSED:
            "MySQL ulanishni rad etdi.",

        ENOTFOUND:
            "MySQL serveri topilmadi.",

        ETIMEDOUT:
            "MySQL ulanish vaqti tugadi.",

        MYSQL_URL_MISSING:
            "MySQL ulanish sozlamasi mavjud emas.",

        MYSQL_URL_INVALID:
            "MySQL ulanish manzili noto‘g‘ri."

    };

    return messages[error.code] ||
        "SQL buyrug‘ini bajarib bo‘lmadi.";
}

// SQL bajarish

app.post("/api/mysql", verifySecret, async (req, res) => {

    const sql = req.body?.sql;

    if (typeof sql !== "string" || !sql.trim()) {

        return res.status(400).json({
            ok: false,
            error: "SQL kodini kiriting."
        });

    }

    if (sql.length > MAX_SQL_LENGTH) {

        return res.status(400).json({
            ok: false,
            error: "SQL kodi juda uzun."
        });

    }

    let statements;

    try {

        statements = splitSQL(sql);

        if (!statements.length) {
            throw new Error("SQL buyrug‘i mavjud emas.");
        }

        if (statements.length > 15) {
            throw new Error(
                "Bir martada ko‘pi bilan 15 ta buyruq."
            );
        }

        statements.forEach(validateSQL);

    } catch (error) {

        return res.status(400).json({
            ok: false,
            error: error.message
        });

    }

    if (activeRequests >= MAX_CONCURRENT) {

        return res.status(429).json({
            ok: false,
            error: "Server band. Qayta urinib ko‘ring."
        });

    }

    activeRequests++;

    const id = crypto.randomBytes(10).toString("hex");

    const database = "studio_" + id;
    const username = "u_" + id;

    const password =
        crypto.randomBytes(24).toString("hex");

    let admin;
    let connection;
    let result;
    let status = 200;
    let timer;
    let timedOut = false;

    try {

        const config = getConfig();

        admin = await mysql.createConnection(config);

        await admin.query({
            sql: `CREATE DATABASE \`${database}\`
                  CHARACTER SET utf8mb4`,
            timeout: 4000
        });

        await admin.query({
            sql: `CREATE USER '${username}'@'%'
                  IDENTIFIED BY '${password}'
                  WITH MAX_USER_CONNECTIONS 1`,
            timeout: 4000
        });

        await admin.query({
            sql: `GRANT SELECT, INSERT, UPDATE, DELETE,
                  CREATE, ALTER, DROP, INDEX
                  ON \`${database}\`.*
                  TO '${username}'@'%'`,
            timeout: 4000
        });

        connection = await mysql.createConnection({

            ...config,

            user: username,
            password: password,
            database: database,
            rowsAsArray: true

        });

        const threadId = Number(connection.threadId);

        timer = setTimeout(() => {

            timedOut = true;

            admin.query({
                sql: `KILL CONNECTION ${threadId}`,
                timeout: 3000
            }).catch(() => {});

            connection.destroy();

        }, 8000);

        await connection.query(
            "SET SESSION MAX_EXECUTION_TIME = 3000"
        );

        await connection.query(
            "SET SESSION innodb_lock_wait_timeout = 3"
        );

        await connection.query(
            "SET SESSION sql_select_limit = 200"
        );

        const results = [];

        for (const statement of statements) {

            if (timedOut) {
                throw new Error("TIMEOUT");
            }

            const [rows, fields] =
                await connection.query({
                    sql: statement,
                    timeout: 4000
                });

            if (Array.isArray(rows)) {

                results.push({

                    columns: (fields || []).map(
                        field => field.name
                    ),

                    rows: rows.slice(0, MAX_ROWS)

                });

            } else {

                results.push({

                    message: "Buyruq bajarildi.",

                    affectedRows:
                        Number(rows.affectedRows || 0)

                });

            }

        }

        result = {
            ok: true,
            results
        };

    } catch (error) {

        console.error(
            "MYSQL_EXECUTION_ERROR:",
            error.code || error.name || "UNKNOWN"
        );

        status = timedOut ? 504 : 400;

        result = {

            ok: false,

            error: timedOut
                ? "SQL bajarish vaqti tugadi."
                : translateError(error)

        };

    } finally {

        clearTimeout(timer);

        if (connection) {
            connection.destroy();
        }

        if (admin) {

            await admin.query({
                sql: `DROP DATABASE IF EXISTS \`${database}\``,
                timeout: 5000
            }).catch((error) => {

                console.error(
                    "DATABASE_CLEANUP_ERROR:",
                    error.code || "UNKNOWN"
                );

            });

            await admin.query({
                sql: `DROP USER IF EXISTS '${username}'@'%'`,
                timeout: 5000
            }).catch((error) => {

                console.error(
                    "USER_CLEANUP_ERROR:",
                    error.code || "UNKNOWN"
                );

            });

            admin.destroy();

        }

        activeRequests--;

    }

    res.status(status).json(result);

});

// Noto‘g‘ri manzillar

app.use((req, res) => {

    res.status(404).json({
        ok: false,
        error: "Manzil topilmadi."
    });

});

// Server xatolari

app.use((error, req, res, next) => {

    console.error(
        "SERVER_ERROR:",
        error.code || error.name || "UNKNOWN"
    );

    res.status(400).json({
        ok: false,
        error: "So‘rovni qayta ishlashda xatolik."
    });

});

// Serverni ishga tushirish

app.listen(PORT, "0.0.0.0", () => {

    console.log(
        `MySQL Studio API: ${PORT}`
    );

    console.log(
        "MYSQL_URL:",
        MYSQL_URL ? "CONFIGURED" : "MISSING"
    );

    console.log(
        "API_SECRET:",
        API_SECRET ? "CONFIGURED" : "MISSING"
    );

});
