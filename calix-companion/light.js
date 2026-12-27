// Shared with the Calix desktop beta. Purely decorative, no client data.
const turn = 2 * Math.PI;
const unit = (t)=>Math.min(1, Math.max(0, t));
const ease = (t)=>1 - (1 - unit(t)) ** 3;
const flash = (t)=>unit(t * 4.5) * (1 - unit((t - 0.24) / 0.76)) ** 1.4;
const active = new Map();
export function clearTrails() {
    for (const cancel of active.values())cancel();
}
export function motionAllowed() {
    return !document.hidden && !document.documentElement.matches("[data-reduce-motion],[data-no-motion],[data-performance=low],[data-public]") && !matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active), print").matches;
}
function layer(name, source, rect, duration, design, paint) {
    if (!motionAllowed() || !source.isConnected || rect.width < 2 || rect.height < 2) return;
    const tree = source.getRootNode();
    const selector = "dialog[open],[popover],:fullscreen";
    const surface = source.closest(selector) || tree instanceof ShadowRoot && tree.host.closest(selector) || document.body;
    const local = surface !== document.body;
    const bounds = local ? surface.getBoundingClientRect() : undefined;
    const x0 = bounds ? bounds.left + surface.clientLeft : 0;
    const y0 = bounds ? bounds.top + surface.clientTop : 0;
    const left = Math.max(x0, rect.x), top = Math.max(y0, rect.y);
    const width = Math.min(x0 + (local ? surface.clientWidth : innerWidth), rect.x + rect.width) - left;
    const height = Math.min(y0 + (local ? surface.clientHeight : innerHeight), rect.y + rect.height) - top;
    if (width < 2 || height < 2 || !Number.isFinite(width + height)) return;
    const c = document.createElement("canvas"), ctx = c.getContext("2d");
    if (!ctx) return;
    const root = document.documentElement;
    const lean = root.matches("[data-performance=balanced],[data-conserve]") || matchMedia("(update: slow)").matches;
    const light = root.dataset.glassLight === "true" || !root.dataset.glassLook && !root.hasAttribute("data-night") && (root.dataset.theme === "light" || getComputedStyle(root).colorScheme === "light");
    const ink = getComputedStyle(root);
    const a = ink.getPropertyValue("--lens-accent").trim();
    const b = ink.getPropertyValue("--lens-second").trim();
    const colors = light ? [
        a || "#3983bf",
        b || "#bb74b4",
        "#c48024",
        "#fbfffe"
    ] : [
        a || "#87e6ff",
        b || "#ffb6df",
        "#ffdb8b",
        "#fffef6"
    ];
    const ratio = Math.min(lean ? 1 : 1.75, devicePixelRatio, Math.sqrt(490000 / (width * height)));
    c.width = Math.ceil(ratio * width);
    c.height = Math.ceil(ratio * height);
    c.inert = true;
    c.dataset.calixLight = name;
    c.dataset.motif = design;
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "all:initial!important;display:block!important;pointer-events:none!important;" + "position:" + (local ? "absolute" : "fixed") + "!important;z-index:2147483600!important;" + "left:" + (left - x0 + (local ? surface.scrollLeft : 0)) + "px!important;" + "top:" + (top - y0 + (local ? surface.scrollTop : 0)) + "px!important;" + "width:" + width + "px!important;height:" + height + "px!important;contain:strict!important;";
    ctx.scale(ratio, ratio);
    ctx.translate(rect.x - left, rect.y - top);
    let frame = 0, start, before = -100, ended = false;
    function cancel() {
        if (ended) return;
        ended = true;
        cancelAnimationFrame(frame);
        c.remove();
        active.delete(name);
    }
    function step(now, prime = false) {
        if (!prime) start ??= now;
        const t = .087 + .913 * (now - (start ?? now)) / duration;
        if (!ctx || ended || t >= 1 || !surface.isConnected || !c.isConnected || surface.tagName === "DIALOG" && !surface.hasAttribute("open") || !motionAllowed()) return cancel();
        if (now - before >= (lean ? 30 : 10)) {
            before = now;
            ctx.clearRect(0, 0, rect.width, rect.height);
            ctx.save();
            paint(ctx, t, colors, lean);
            ctx.restore();
        }
        frame = requestAnimationFrame(step);
    }
    active.get(name)?.();
    active.set(name, cancel);
    surface.append(c);
    step(performance.now(), true);
    return cancel;
}
function star(ctx, x, y, size, angle, color, alpha, glow = false) {
    if (size < .35 || alpha <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = unit(alpha);
    if (glow) {
        const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.45 * size);
        halo.addColorStop(0, color);
        halo.addColorStop(1, "transparent");
        ctx.fillStyle = halo;
        ctx.globalAlpha *= .48;
        ctx.fillRect(-size * 2.5, -size * 2.5, size * 5, size * 5);
        ctx.globalAlpha = unit(alpha);
    }
    ctx.scale(size * .76, size);
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.quadraticCurveTo(.11, -.13, 1, 0);
    ctx.quadraticCurveTo(.11, .13, 0, 1);
    ctx.quadraticCurveTo(-.11, .13, -1, 0);
    ctx.quadraticCurveTo(-.11, -.13, 0, -1);
    ctx.fillStyle = color;
    ctx.fill();
    if (glow) {
        ctx.scale(.56, .56);
        ctx.fillStyle = "#fffefa";
        ctx.fill();
    }
    ctx.restore();
}
export function pulse(source, target, kind) {
    const done = kind === "complete", hover = kind === "hover", back = kind === "return";
    const reach = hover ? 23 : done ? 62 : kind === "tap" ? 33 : 46;
    const side = reach + 13;
    return layer(hover ? "glint" : "pulse", source, {
        x: target.x - side,
        y: target.y - side,
        width: 2 * side,
        height: 2 * side
    }, done ? 625 : hover ? 355 : 445, kind, (c, t, colors, lean)=>{
        c.translate(side, side);
        if (!hover) {
            const r = back ? reach * .74 * (1 - t) ** 1.4 : 3 + reach * .66 * ease(t);
            for(let i = 0; i < 2; i++){
                c.globalAlpha = (1 - t) ** 1.65 * .94;
                c.strokeStyle = colors[i ? 3 : 0];
                c.lineWidth = 1.6 - .95 * t;
                c.beginPath();
                c.arc(0, 0, r + i * 2.8, t * 4 + i * Math.PI, t * 4 + i * Math.PI + (done ? 4.25 : 2.6));
                c.stroke();
            }
        }
        const count = hover ? 2 : lean ? 3 : done ? 10 : kind === "pick" ? 7 : 4;
        for(let i = 0; i < count; i++){
            const k = unit((t - i % 4 * .053) / .83);
            const a = -1.08 + i * 2.4 + (back ? -1 : 1) * k * .48;
            const r = (back ? 1 - ease(k) : ease(k)) * reach * (.55 + i % 4 * .135);
            const left = hover ? i * -11 : Math.cos(a) * r;
            const top = hover ? -7 * k + i * 6 : Math.sin(a) * r - (done ? k * 12 : 0);
            const p = flash(k);
            star(c, left, top, (.35 + p) * (i % 3 ? 3 : hover ? 6 : 7), k * .82 - .5, colors[(done ? i + 2 : i) % 4], p, !lean && i % 3 === 0);
        }
    });
}
function heightAt(theme, x, offset) {
    const a = turn * x;
    switch(theme){
        case "graph":
            return .5 + .16 * Math.cos(2.5 * a + offset) + offset * .06;
        case "tide":
            return .52 + .16 * Math.sin(a * 1.75 + offset) + .07 * Math.cos(a * 2.5);
        case "petals":
            return .32 + .3 * Math.sin(a * .55 + .15 * offset) + offset * .12;
        case "ribbon":
            return .55 + .17 * Math.sin(1.12 * a + offset) + offset * .05;
        case "iris":
            return .5 + (.26 * Math.sin(a * .5) + .03) * offset;
        case "daybreak":
            return .74 - .47 * Math.sin(a * .5) + offset * .12;
        case "orbit":
            return .7 - .45 * x + .19 * Math.sin(a + offset);
    }
}
export function sweep(source, box, theme, back = false, ms = 610, kind = "pass") {
    const w = box.width, h = box.height;
    return layer(kind, source, box, ms, theme, (c, t, colors, lean)=>{
        if (back) {
            c.translate(w, 0);
            c.scale(-1, 1);
        }
        if (theme === "petals") colors = [
            "#ffcc80",
            "#ff99b0",
            "#84e3cf",
            "#fffde6"
        ];
        const head = 1.38 * (1 - (1 - t) ** 2) - .05;
        const tail = head - .58;
        const y = (x, offset = 0)=>h * heightAt(theme, x, offset);
        const alpha = Math.min(unit(t * 10), unit((1 - t) * 2.2));
        const from = Math.max(0, tail), to = Math.min(1, head);
        if (from < to) {
            const strips = lean ? [
                0
            ] : [
                -1,
                1,
                0
            ];
            for (const strip of strips){
                const lag = Math.abs(strip) * .075;
                const trail = c.createLinearGradient(tail * w, 0, head * w, 0);
                trail.addColorStop(0, "transparent");
                trail.addColorStop(.66, strip ? colors[1] : colors[0]);
                trail.addColorStop(1, colors[strip ? 2 : 3]);
                c.strokeStyle = trail;
                c.lineCap = "round";
                c.beginPath();
                for(let i = 0; i <= 50; i++){
                    const x = from + (to - from) * i / 50 - lag;
                    c.lineTo(x * w, y(x, strip));
                }
                if (!strip && !lean) {
                    c.globalAlpha = alpha * .085;
                    c.lineWidth = 11;
                    c.stroke();
                }
                c.globalAlpha = alpha * (strip ? .43 : .86);
                c.lineWidth = strip ? .9 : 1.55;
                c.stroke();
            }
        }
        if (head > 0 && head < 1) {
            star(c, head * w, y(head), Math.min(14, h * .24), .2 - .5 * t, colors[0], alpha, true);
            star(c, (head - .037) * w, y(head - .037) - 6, 5, .5, colors[2], alpha);
        }
        const count = lean ? 5 : w < 440 ? 9 : 15;
        for(let i = 0; i < count; i++){
            const p = (i + .5) / count;
            const time = unit((head - p) * 1.65);
            const amp = flash(time);
            const rise = (i * 19 % 9 - 4) * h * .064 * ease(time);
            star(c, p * w + 8 * time, y(p) + rise, (i % 3 ? 3.5 : 8.5) * (.35 + amp), time - .3, colors[i % 4], amp * alpha, !lean && i % 3 === 0);
        }
    });
}
