const pages = [...document.querySelectorAll(".page")];
const navLinks = [...document.querySelectorAll("#nav a")];
const slider = document.querySelector("#nav .slider");

let afterShow = () => {};

function moveSlider() {
    const a = document.querySelector("#nav a.on");

    if (!slider) return;

    slider.style.opacity = a ? 1 : 0;
    slider.style.visibility = a ? "visible" : "hidden";

    if (!a || !a.offsetWidth) {
        slider.style.opacity = 0;
        slider.style.visibility = "hidden";
        return;
    }

    slider.style.width = a.offsetWidth + "px";
    slider.style.transform = `translateX(${a.offsetLeft}px)`;
}

const REVEAL = "h1,h2,.lead,.who,.actions,.stage,.chips,.prose,.values>div,.trio>article,.steps>li,.shot,.ticks li,.offer>article,.note,.chart,.stat,.meta,.profiles>li,.plist>li,.info,.g>figure,.gnote";
const TAB_KIDS = ".chart,.stat,.trio>article,.meta,.profiles>li,.plist>li,.g>figure";

function playIn(els) {
    els.forEach((el, i) => {
        el.style.setProperty("--i", Math.min(i, 12));
        el.classList.remove("in");
        void el.offsetWidth;
        el.classList.add("in");
    });
}

const isLive = el => {
    const p = el.closest("[data-c]");
    return !p || (!p.hidden && !p.classList.contains("off"));
};

function show(id) {
    pages.forEach(p => p.hidden = p.id !== id);

    navLinks.forEach(a => {
        const on = a.getAttribute("href") === "#" + id;

        a.classList.toggle("on", on);

        on
            ? a.setAttribute("aria-current", "page")
            : a.removeAttribute("aria-current");
    });

    window.scrollTo(0, 0);

    const page = document.getElementById(id);
    page.scrollTop = 0;

    moveSlider();
    afterShow();

    playIn([...page.querySelectorAll(REVEAL)].filter(isLive));
}

document.addEventListener("click", e => {
    const link = e.target.closest('a[href^="#"]');

    if (!link) return;

    const id = link.getAttribute("href").slice(1);

    if (id === "") {
        e.preventDefault();
        return;
    }

    if (pages.some(p => p.id === id)) {
        e.preventDefault();
        show(id);
    }
});

history.replaceState(null, "", location.pathname + location.search);

show("home");

requestAnimationFrame(() => slider && slider.classList.add("ready"));

window.addEventListener("resize", moveSlider);

document.fonts && document.fonts.ready.then(moveSlider);

const nav = document.getElementById("nav");
const menu = document.getElementById("menu");

menu?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", open);
});

nav.addEventListener("click", e => {
    if (e.target.tagName === "A") {
        nav.classList.remove("open");
        menu.setAttribute("aria-expanded", false);
    }
});

const charts = [
    ["Concept appeal", [["Very appealing", 63.6], ["Appealing", 36.4]]],
    ["Prototype design", [["Excellent", 54.5], ["Good", 36.4], ["Average", 9.1]]],
    ["Usefulness for a business", [["Very useful", 63.6], ["Useful", 36.4]]],
    ["Likely to buy", [["Very likely", 54.5], ["Likely", 45.5]]],
    ["Could improve customer engagement", [["Yes", 90.9], ["Maybe", 9.1]]],
    ["Reasonable price", [["Below ₱1,000", 9.1], ["₱1,000–1,999", 27.3], ["₱2,000–2,999", 18.2], ["₱3,000–3,999", 9.1], ["₱4,000–4,999", 9.1], ["₱5,000 or more", 27.3]]]
];

const features = [
    ["Easy setup and operation", 10],
    ["Good photo quality", 8],
    ["Convenient digital photo access", 5],
    ["Compact and portable design", 5],
    ["Stable phone holder", 4],
    ["Durable components", 1]
];

const row = (label, text, pct) =>
    `<div class="row"><span>${label}</span><span>${text}</span><div class="track"><i data-w="${pct}"></i></div></div>`;

const chartBox = document.getElementById("charts");

if (chartBox) {
    chartBox.innerHTML = charts.map(([t, rows]) =>
        `<article class="chart"><h3>${t}</h3>${rows.map(([l, v]) => row(l, v + "%", v)).join("")}</article>`
    ).join("");
}

const featBox = document.getElementById("features");

if (featBox) {
    featBox.innerHTML = features.map(([l, n]) =>
        row(l, n + " of 11", (n / 11) * 100)
    ).join("");
}

const growBars = bars => bars.forEach(b => {
    b.style.transition = "none";
    b.style.width = "0";
    void b.offsetWidth;
    b.style.transition = "";

    requestAnimationFrame(() =>
        requestAnimationFrame(() =>
            b.style.width = b.dataset.w + "%"
        )
    );
});

afterShow = () => {
    document.querySelectorAll("i[data-w]").forEach(b => {
        b.style.transition = "none";
        b.style.width = "0";
        void b.offsetWidth;
        b.style.transition = "";
    });

    const pg = pages.find(p => !p.hidden);

    if (pg) {
        growBars([...pg.querySelectorAll("i[data-w]")].filter(isLive));
    }
};


function closeDropdowns() {
    document.querySelectorAll(".dd-menu").forEach(m => {
        m.hidden = true;
        const t = m.parentElement.querySelector(".dd-toggle");
        t && t.setAttribute("aria-expanded", "false");
    });
}

document.querySelectorAll(".dd-toggle").forEach(t => {
    t.addEventListener("click", e => {
        e.stopPropagation();
        const menu = t.parentElement.querySelector(".dd-menu");
        const open = menu.hidden;
        closeDropdowns();
        menu.hidden = !open;
        t.setAttribute("aria-expanded", open);
    });
});

document.addEventListener("click", e => {
    if (!e.target.closest(".dd-wrap")) closeDropdowns();
});

document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeDropdowns();
});

document.querySelectorAll("[data-tabs]").forEach(box => {
    const btns = [...box.querySelectorAll(".chips button[data-f]")];
    const items = [...box.querySelectorAll("[data-c]")];

    const set = (f, anim) => {
        btns.forEach(b => b.classList.toggle("on", b.dataset.f === f));

        const ddLabel = box.querySelector(".dd-label");

        if (ddLabel) {
            const cur = btns.find(b => b.dataset.f === f);
            if (cur) ddLabel.textContent = cur.textContent;
        }

        closeDropdowns();

        items.forEach(i => {
            const off = i.dataset.c !== f;

            if (i.closest(".stack")) {
                i.classList.toggle("off", off);
                i.inert = off;
            } else {
                i.hidden = off;
            }
        });

        if (anim) {
            const cur = items.filter(i => i.dataset.c === f);

            growBars(cur.flatMap(p => [...p.querySelectorAll("i[data-w]")]));

            playIn(cur.flatMap(p => {
                const kids = [...p.querySelectorAll(TAB_KIDS)];
                return kids.length ? kids : [p];
            }));
        }
    };

    btns.forEach(b => b.addEventListener("click", () => {
        if (!b.classList.contains("on") || box.closest("#survey")) {
            set(b.dataset.f, true);
        }
    }));

    set(btns[0].dataset.f);
});

const team = [
    {
        name: "Karl David Kitashima",
        initials: "KK",
        role: "member",
        short: '"Let the hard days teach you, and let the good days remind you why you kept going."',
        photo: "assets/team/profile/karl.jpg",
        full: "assets/team/photo/karl.jpg",
        instagram: "https://www.instagram.com/karlfiles_/",
        facebook: "https://www.facebook.com/karl.kitashima"
    },
    {
        name: "John Justin Pilar",
        initials: "JP",
        role: "member",
        short: '"Small steps still move you forward, even when no one is watching."',
        photo: "assets/team/profile/justin.jpg",
        full: "assets/team/photo/justin.jpg",
        instagram: "https://www.instagram.com/justinn.raw/",
        facebook: "https://www.facebook.com/Meeeeeooooowwww"
    },
    {
        name: "John Kenneth Paala",
        initials: "JK",
        role: "member",
        short: '"Be patient with yourself. Nothing in nature blooms all year."',
        photo: "assets/team/profile/kenneth.jpg",
        full: "assets/team/photo/kenneth.jpg",
        instagram: "https://www.instagram.com/kenth.stu",
        facebook: "https://www.facebook.com/john.kenneth.paala.2024"
    },
    {
        name: "Arvin Catuy",
        initials: "AC",
        role: "member",
        short: '"Keep going no matter how bad the situation gets"',
        photo: "assets/team/profile/arvin.jpg",
        full: "assets/team/photo/arvin.jpg",
        instagram: "https://instagram.com/vienn_kozu/",
        facebook: "https://www.facebook.com/arvincatuy2024"
    },
    {
        name: "Eizel Nicole Santiago",
        initials: "ES",
        role: "member",
        short: '"The people you laugh with become the memories you keep."',
        photo: "assets/team/profile/eizel.jpg",
        full: "assets/team/photo/eizel.jpg",
        instagram: "https://www.instagram.com/callme.traya/",
        facebook: "https://www.facebook.com/nico.zel098"
    },
    {
        name: "Carl Jarell Tejada",
        initials: "CT",
        role: "member",
        short: '"Some days you grow, some days you rest, and both days matter."',
        photo: "assets/team/profile/carl.jpg",
        full: "assets/team/photo/carl.jpg",
        instagram: "https://www.instagram.com/clb.jarell/",
        facebook: "https://www.facebook.com/carljarell03"
    }
];

const socials = [
    ["instagram", "Instagram"],
    ["facebook", "Facebook"]
];

const icons = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>'
};

const fullPhoto = m => m.full;

document.addEventListener("error", e => {
    const t = e.target;

    if (!t.matches) return;

    if (t.matches(".m-full img") && t.dataset.fb) {
        const fb = t.dataset.fb;
        t.dataset.fb = "";
        t.src = fb;
        return;
    }

    if (t.matches(".av img, .m-pic img, .m-full img")) {
        t.remove();
    }
}, true);

const avatar = (m, cls = "") =>
    `<div class="av ${cls}"><span>${m.initials}</span><img src="${m.photo}" alt="" loading="lazy"></div>`;

const cardsBox = document.getElementById("cards");
const plistBox = document.getElementById("plist");

if (cardsBox) {
    cardsBox.innerHTML = team.map((m, i) =>
        `<li tabindex="0" role="button" data-i="${i}" aria-label="View ${m.name}'s profile">${avatar(m)}<h3>${m.name}</h3></li>`
    ).join("");
}

if (plistBox) {
    plistBox.innerHTML = team.map((m, i) =>
        `<li tabindex="0" role="button" data-i="${i}" aria-label="View ${m.name}'s profile">${avatar(m, "sm")}<b>${m.name}</b></li>`
    ).join("");
}


const canTilt = matchMedia("(hover:hover) and (pointer:fine)").matches;

if (cardsBox && canTilt) {
    const MAX = 8;

    cardsBox.addEventListener("mousemove", e => {
        const li = e.target.closest("li");
        if (!li) return;

        const r = li.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;

        li.style.setProperty("--ry", ((x - .5) * MAX).toFixed(2) + "deg");
        li.style.setProperty("--rx", ((.5 - y) * MAX).toFixed(2) + "deg");
        li.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        li.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });

    cardsBox.addEventListener("mouseout", e => {
        const li = e.target.closest("li");

        if (li && !li.contains(e.relatedTarget)) {
            ["--rx", "--ry", "--mx", "--my"].forEach(p => li.style.removeProperty(p));
        }
    });
}


const EASE = "cubic-bezier(.2,.8,.2,1)";

function makeAnim(target, from, opening) {
    const f = from && from.isConnected ? from.getBoundingClientRect() : null;
    const t = target.getBoundingClientRect();
    let small;

    if (f && f.width && t.width && t.height) {
        const dx = (f.left + f.width / 2) - (t.left + t.width / 2);
        const dy = (f.top + f.height / 2) - (t.top + t.height / 2);
        const sc = Math.max(.12, Math.min(1, f.width / t.width, f.height / t.height));
        small = { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: 0 };
    } else {
        small = { transform: "scale(.94)", opacity: 0 };
    }

    const full = { transform: "none", opacity: 1 };

    return target.animate(opening ? [small, full] : [full, small], {
        duration: opening ? 450 : 330,
        easing: EASE,
        fill: opening ? "backwards" : "forwards"
    });
}

function closeDialog(dlg, target, from) {
    if (dlg.dataset.closing) return;

    dlg.dataset.closing = "1";
    dlg.classList.add("closing");
    ["--rx", "--ry", "--mx", "--my", "--px", "--py"].forEach(p => dlg.style.removeProperty(p));

    const anim = makeAnim(target, from, false);

    const done = () => {
        dlg.close();
        dlg.classList.remove("closing");
        delete dlg.dataset.closing;
        anim && anim.cancel();
    };

    anim ? anim.finished.then(done, done) : done();
}

let mdFrom = null;
let lbFrom = null;

const md = document.getElementById("member");

function openMember(i, from) {
    mdFrom = from || null;
    ["--rx", "--ry", "--mx", "--my", "--px", "--py"].forEach(p => md.style.removeProperty(p));
    const m = team[i];

    md.querySelector(".m-pic").innerHTML =
        `<span>${m.initials}</span><img src="${m.photo}" alt="${m.name}">`;

    md.querySelector(".m-full").innerHTML =
        `<span class="m-ini">${m.initials}</span><img src="${fullPhoto(m)}" data-fb="${m.photo}" alt="${m.name}, full photo">`;

    md.querySelector("h3").textContent = m.name;

    const desc = md.querySelector(".m-desc");
    desc.textContent = m.short;

    const brand = document.createElement("span");
    brand.className = "m-brand";
    brand.textContent = "KALEMBANG TEAM";

    desc.append(brand);

    md.querySelector(".m-social").innerHTML = socials.map(([k, label]) =>
        m[k]
            ? `<li><a href="${m[k]}" target="_blank" rel="noopener" aria-label="${label}">${icons[k]}</a></li>`
            : `<li><span class="dim" title="${label} link coming soon" aria-hidden="true">${icons[k]}</span></li>`
    ).join("");

    md.showModal();
    makeAnim(md, mdFrom, true);
}

document.addEventListener("click", e => {
    const item = e.target.closest("#team [data-i]");

    if (item) {
        openMember(+item.dataset.i, item);
    }
});

document.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;

    const item = e.target.closest && e.target.closest("#team [data-i]");

    if (item) {
        e.preventDefault();
        openMember(+item.dataset.i, item);
    }
});

md.addEventListener("click", e => {
    if (e.target === md || e.target.closest(".x")) {
        closeDialog(md, md, mdFrom);
    }
});

md.addEventListener("cancel", e => {
    e.preventDefault();
    closeDialog(md, md, mdFrom);
});

if (canTilt) {
    // Smooth tilt: the mouse only sets a TARGET; every frame the card eases toward it.
    // So moving to another side, or leaving the card, glides instead of snapping.
    const MAX_TILT = 2.5;   // degrees (was 4)  -> lower = calmer
    const EASE = 0.06;      // 0.03 = floaty, 0.1 = quicker
    const cur = { rx: 0, ry: 0, mx: 50, my: 50, px: 0, py: 0 };
    const tgt = { rx: 0, ry: 0, mx: 50, my: 50, px: 0, py: 0 };
    let raf = 0;

    const resetTilt = () => {
        Object.assign(cur, { rx: 0, ry: 0, mx: 50, my: 50, px: 0, py: 0 });
        Object.assign(tgt, cur);
        cancelAnimationFrame(raf);
        raf = 0;
    };

    const frame = () => {
        raf = 0;
        if (md.dataset.closing || !md.open) { resetTilt(); return; }

        let moving = false;
        for (const k in cur) {
            const d = tgt[k] - cur[k];
            if (Math.abs(d) > 0.005) { cur[k] += d * EASE; moving = true; }
            else cur[k] = tgt[k];
        }

        md.style.setProperty("--rx", cur.rx.toFixed(3) + "deg");
        md.style.setProperty("--ry", cur.ry.toFixed(3) + "deg");
        md.style.setProperty("--mx", cur.mx.toFixed(1) + "%");
        md.style.setProperty("--my", cur.my.toFixed(1) + "%");
        md.style.setProperty("--px", cur.px.toFixed(3));
        md.style.setProperty("--py", cur.py.toFixed(3));

        if (moving) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    const release = () => {
        Object.assign(tgt, { rx: 0, ry: 0, mx: 50, my: 50, px: 0, py: 0 });
        kick();
    };

    md.addEventListener("mousemove", e => {
        if (md.dataset.closing) return;

        const r = md.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;

        if (x < 0 || x > 1 || y < 0 || y > 1) { release(); return; }

        tgt.ry = (x - .5) * MAX_TILT;
        tgt.rx = (.5 - y) * MAX_TILT;
        tgt.mx = x * 100;
        tgt.my = y * 100;
        tgt.px = (x - .5) * 2;
        tgt.py = (y - .5) * 2;
        kick();
    });

    md.addEventListener("mouseleave", release);
    md.addEventListener("close", resetTilt);
}

const INQUIRY_EMAIL = "your-email@example.com";
const inquiry = document.getElementById("inquiry");

if (inquiry) {
    const fields = {
        name: {
            input: inquiry.elements.name,
            empty: "Please enter your name."
        },
        email: {
            input: inquiry.elements.email,
            empty: "Please enter your email address.",
            invalid: "Please enter a valid email address."
        },
        message: {
            input: inquiry.elements.message,
            empty: "Please enter your message."
        }
    };

    function showError(input, message) {
        const label = input.closest("label");
        const error = label.querySelector(".field-error");

        error.textContent = message;
        error.classList.add("show");
        input.classList.add("invalid");
        input.setAttribute("aria-invalid", "true");
    }

    function clearError(input) {
        const label = input.closest("label");
        const error = label.querySelector(".field-error");

        error.textContent = "";
        error.classList.remove("show");
        input.classList.remove("invalid");
        input.removeAttribute("aria-invalid");
    }

    Object.values(fields).forEach(field => {
        field.input.addEventListener("input", () => {
            clearError(field.input);
        });
    });

    inquiry.addEventListener("submit", e => {
        e.preventDefault();

        let firstInvalid = null;

        Object.values(fields).forEach(field => {
            const input = field.input;
            const value = input.value.trim();

            clearError(input);

            let message = "";

            if (!value) {
                message = field.empty;
            } else if (input.type === "email" && !input.validity.valid) {
                message = field.invalid;
            }

            if (message) {
                showError(input, message);

                if (!firstInvalid) {
                    firstInvalid = input;
                }
            }
        });

        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }

        const f = new FormData(inquiry);
        const subject = `SnapBox inquiry: ${f.get("topic")}`;
        const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;

        inquiry.querySelector(".f-note").textContent =
            `Thanks, ${f.get("name")}! Your email app should open with your inquiry ready to send.`;

        location.href =
            `mailto:${INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        inquiry.reset();

        Object.values(fields).forEach(field => {
            clearError(field.input);
        });
    });
}

const lb = document.getElementById("lb");
const lbBox = lb.querySelector(".lb-imgs");

lb.querySelector("button").textContent = "← Back";

const openLb = async (imgs, from) => {
    lbBox.innerHTML = "";
    lbBox.classList.toggle("two", imgs.length > 1);
    lbFrom = from || null;

    imgs.forEach(i => {
        const n = document.createElement("img");
        n.src = i.currentSrc || i.src;
        n.alt = i.alt;
        lbBox.append(n);
    });

    await Promise.all([...lbBox.children].map(n =>
        n.decode ? n.decode().catch(() => {}) : null
    ));

    lb.showModal();
    makeAnim(lbBox, lbFrom, true);
};

document.querySelectorAll(".g img").forEach(img => {
    img.addEventListener("click", () => openLb([img], img));
});

document.querySelectorAll(".steps li").forEach(li => {
    li.addEventListener("click", () => {
        const imgs = [...li.querySelectorAll("img")];

        if (imgs.length) {
            openLb(imgs, li);
        }
    });
});

lb.addEventListener("click", e => {
    if (!e.target.closest("img")) {
        closeDialog(lb, lbBox, lbFrom);
    }
});

lb.addEventListener("cancel", e => {
    e.preventDefault();
    closeDialog(lb, lbBox, lbFrom);
});

document.getElementById("year").textContent = new Date().getFullYear();

const inField = t => t && t.closest && t.closest("input,textarea,select");

document.addEventListener("contextmenu", e => e.preventDefault());

document.addEventListener("selectstart", e => {
    if (!inField(e.target)) {
        e.preventDefault();
    }
});

document.addEventListener("dragstart", e => e.preventDefault());

document.addEventListener("copy", e => {
    if (!inField(e.target)) {
        e.preventDefault();
    }
});

document.addEventListener("cut", e => {
    if (!inField(e.target)) {
        e.preventDefault();
    }
});

document.addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;

    const blocked =
        e.key === "F12" ||
        (ctrl && e.shiftKey && ["i", "j", "c", "k"].includes(k)) ||
        (ctrl && ["u", "s", "p"].includes(k)) ||
        (e.metaKey && e.altKey && ["i", "j", "c", "u"].includes(k)) ||
        (e.key === "Tab" || e.code === "Tab");

    if (blocked) {
        e.preventDefault();
        e.stopImmediatePropagation();
    }
}, true);

window.addEventListener("keydown", e => {
    if (e.key === "Tab") {
        e.preventDefault();
    }
}, true);