// Paste di DevTools Console pas sion kebuka

(async () => {
    const RATING = "4";
    const COMMENT_BEST = "Sudah baik dan menyenangkan";
    const COMMENT_HOPE = "Pertahankan dan tingkatkan lagi";
    const DELAY_MS = 600;

    const BASE = "https://sion.stikom-bali.ac.id";
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    const courses = [...document.querySelectorAll(".load-pertanyaan")].map((b) => ({
        nama: b.textContent.trim(),
        kode: b.dataset.kode,
        kelas: b.dataset.kelas,
        semester: b.dataset.semester,
        bol_semester: b.dataset.bol_semester,
        tahun: b.dataset.tahun,
    }));

    console.log(`Found ${courses.length} course(s)`);

    for (const { nama, ...payload } of courses) {
        try {
            const res = await fetch(`${BASE}/event/load_kuesioner_pbm`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                },
                body: JSON.stringify(payload),
            });

            const doc = new DOMParser().parseFromString(await res.text(), "text/html");
            const form = doc.querySelector("#form-pbm");

            if (!form) {
                console.warn(`[skip] ${nama}: no form found (already filled?)`);
                continue;
            }

            const body = new URLSearchParams();

            form.querySelectorAll("input[type=hidden]").forEach((el) =>
                body.append(el.name, el.value)
            );

            const radioNames = new Set(
                [...form.querySelectorAll("input[type=radio]")].map((r) => r.name)
            );
            radioNames.forEach((name) => body.append(name, RATING));

            form.querySelectorAll("textarea").forEach((t) =>
                body.append(t.name, t.name === "komentar2" ? COMMENT_HOPE : COMMENT_BEST)
            );

            const save = await fetch(form.getAttribute("action"), {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: body.toString(),
            });

            console.log(
                `[${save.ok ? "ok" : "FAIL"}] ${nama} -> ${radioNames.size} answers, HTTP ${save.status}`
            );
        } catch (err) {
            console.error(`[error] ${nama}`, err);
        }

        await sleep(DELAY_MS);
    }

    console.log("Done. Reloading...");
    location.reload();
})();
