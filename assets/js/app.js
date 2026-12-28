const $ = (s) => document.querySelector(s),
    $$ = (s) => document.querySelectorAll(s),
    KEY = "budewi-cart";
let cart = {};
try {
    cart = JSON.parse(localStorage.getItem(KEY)) || {};
} catch {}
const rp = (n) => "Rp" + n.toLocaleString("id-ID");
// Harga selalu diambil dari tombol di halaman menu bila ada, agar tidak basi
$$(".add").forEach((b) => {
    const c = cart[b.dataset.id];
    if (c) c.h = b.dataset.h === "" ? null : +b.dataset.h;
});
function sum() {
    let t = 0,
        u = false;
    Object.values(cart).forEach((c) => (c.h === null ? (u = true) : (t += c.h * c.q)));
    return !u
        ? rp(t)
        : t
          ? rp(t) + " + menu yang harganya perlu dikonfirmasi"
          : "menunggu konfirmasi harga";
}
function render() {
    try {
        localStorage.setItem(KEY, JSON.stringify(cart));
    } catch {}
    const list = $("#items");
    list.textContent = "";
    let q = 0;
    for (const [id, c] of Object.entries(cart)) {
        q += c.q;
        const li = document.createElement("li"),
            b = document.createElement("b");
        b.textContent = c.n;
        li.append(b);
        const btn = (t, label, fn) => {
            const e = document.createElement("button");
            e.textContent = t;
            e.ariaLabel = label + " " + c.n;
            e.onclick = () => {
                fn();
                if (c.q < 1) delete cart[id];
                render();
            };
            li.append(e);
        };
        btn("−", "Kurangi", () => c.q--);
        li.append(" " + c.q + " ");
        btn("+", "Tambah", () => c.q++);
        btn("Hapus", "Hapus", () => (c.q = 0));
        list.append(li);
    }
    if (!q) list.innerHTML = "<li>Keranjang masih kosong. Pilih lauk di halaman Menu.</li>";
    $("#count").textContent = q;
    $("#total").textContent = "Total: " + (q ? sum() : rp(0));
    $("#checkout").disabled = !q;
}
$$(".add").forEach(
    (b) =>
        (b.onclick = () => {
            const { id, n, h } = b.dataset;
            (cart[id] ??= { n, h: h === "" ? null : +h, q: 0 }).q++;
            render();
            b.textContent = "Ditambahkan";
            setTimeout(() => (b.textContent = "Tambah pesanan"), 900);
        }),
);
$("#open").onclick = () => $("#cart").showModal();
$("#close").onclick = () => $("#cart").close();
$("#checkout").onclick = () => {
    const lines = Object.values(cart).map(
        (c) => `- ${c.n} x${c.q}${c.h === null ? "" : " = " + rp(c.h * c.q)}`,
    );
    const t = [
        "Halo Bu Dewi, saya mau pesan:",
        ...lines,
        "Total: " + sum(),
        "Nama: " + $("#nama").value,
        "Pengambilan: " + $("#cara").value,
        ...($("#cara").value === "Diantar ke rumah"
            ? ["Alamat antar: " + $("#alamat").value, "(Total belum termasuk ongkos antar)"]
            : []),
        "Catatan: " + $("#catatan").value,
    ].join("\n");
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`, "_blank", "noopener");
};
$("#burger").onclick = (e) =>
    e.target.setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
$$("[data-f]").forEach(
    (b) =>
        (b.onclick = () => {
            $$("[data-f]").forEach((x) => x.setAttribute("aria-pressed", x === b));
            $$(".card").forEach(
                (c) => (c.hidden = b.dataset.f !== "Semua" && c.dataset.k !== b.dataset.f),
            );
        }),
);
const s = $("#stage");
if (s && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    s.onpointermove = (e) => {
        const r = s.getBoundingClientRect();
        s.style.setProperty("--x", ((e.clientX - r.left) / r.width - 0.5) * 24 + "deg");
        s.style.setProperty("--y", (0.5 - (e.clientY - r.top) / r.height) * 18 + "deg");
    };
    s.onpointerleave = () => s.removeAttribute("style");
}
render();
