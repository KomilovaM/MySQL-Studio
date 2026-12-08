
"use strict";

const API_URL =
    "https://mysql-studio-production.up.railway.app/api/mysql";

const MAX_SQL_LENGTH = 20000;

exports.handler = async function (event) {

    const headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
    };

    function respond(statusCode, data) {

        return {
            statusCode,
            headers,
            body: JSON.stringify(data)
        };

    }

    const method = event.httpMethod;

    if (method !== "GET" && method !== "POST") {

        return respond(405, {
            ok: false,
            error: "Bu so‘rov usuliga ruxsat berilmagan."
        });

    }

    const API_SECRET = process.env.API_SECRET;

    if (!API_SECRET) {

        return respond(503, {
            ok: false,
            ready: false,
            error: "Server sozlamalari tayyor emas."
        });

    }

    const options = {

        method,

        headers: {
            "Content-Type": "application/json",
            "x-api-secret": API_SECRET
        },

        redirect: "error",

        signal: AbortSignal.timeout(12000)

    };

    if (method === "POST") {

        let data;

        try {

            if (
                event.isBase64Encoded ||
                !event.body ||
                event.body.length > 100000
            ) {
                throw new Error("INVALID_BODY");
            }

            data = JSON.parse(event.body);

        } catch {

            return respond(400, {
                ok: false,
                error: "So‘rov formati noto‘g‘ri."
            });

        }

        if (
            typeof data?.sql !== "string" ||
            !data.sql.trim()
        ) {

            return respond(400, {
                ok: false,
                error: "SQL kodini kiriting."
            });

        }

        if (data.sql.length > MAX_SQL_LENGTH) {

            return respond(400, {
                ok: false,
                error: "SQL kodi juda uzun."
            });

        }

        options.body = JSON.stringify({
            sql: data.sql
        });

    }

    try {

        const response = await fetch(
            API_URL,
            options
        );

        const data = await response.json();

        if (response.status === 401) {

            return respond(503, {
                ok: false,
                ready: false,
                error: "Server ulanish sozlamalarida xatolik."
            });

        }

        return respond(
            response.status,
            data
        );

    } catch (error) {

        if (
            error.name === "TimeoutError" ||
            error.name === "AbortError"
        ) {

            return respond(504, {
                ok: false,
                ready: false,
                error: "Server javob berish vaqti tugadi."
            });

        }

        return respond(503, {
            ok: false,
            ready: false,
            error: "MySQL serveriga ulanib bo‘lmadi."
        });

    }

};
