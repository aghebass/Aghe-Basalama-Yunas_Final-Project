/* ===== Semua logika DOM. Tiap fitur dicek dulu elemennya agar tidak error di halaman lain ===== */
document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "museumArtefak"; // kunci localStorage untuk artefak donasi
  const THEME_KEY = "museumTema";      // kunci localStorage untuk tema

  /* 1. Menu hamburger (mobile) */
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open);
      navToggle.textContent = open ? "✕" : "☰";
    });
  }

  /*  2. Dark mode, preferensi disimpan di localStorage  */
  const themeToggle = document.getElementById("themeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeToggle) themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  }
  let savedTheme = "light";
  try { savedTheme = localStorage.getItem(THEME_KEY) || "light"; } catch (e) {}
  applyTheme(savedTheme);
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /*  Fungsi data: ambil artefak donasi dari localStorage  */
  function getDonations() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) { return []; }
  }

  /*  3. Katalog dinamis (hanya di index.html)  */
  const grid = document.getElementById("artifactGrid");
  if (grid) {
    // Data awal 6 artefak
    const defaultArtifacts = [
      { emoji: "🎟️", judul: "Tiket Bioskop Pudar", tahun: 2019, kategori: "Nostalgia", cerita: "Tiket nonton pertama bareng teman sekelas, setelah kabur dari tugas kelompok. Tintanya sudah hilang, jadi kami tidak ingat lagi filmnya. Yang diingat hanya tawa di barisan belakang." },
      { emoji: "🖊️", judul: "Pulpen Pinjaman Abadi", tahun: 2021, kategori: "Kocak", cerita: "Dipinjam saat ujian dan tidak pernah kembali. Sudah berpindah ke empat tangan, tiga kelas, dan satu organisasi. Pemilik aslinya sudah lupa, tapi pulpen ini terus menulis." },
      { emoji: "☂️", judul: "Payung Patah Badai", tahun: 2022, kategori: "Kocak", cerita: "Gugur dalam tugas saat hujan angin di depan gerbang kampus. Tiga rangkanya menekuk ke arah yang berbeda. Pemiliknya pulang basah kuyup dan tetap menyimpannya." },
      { emoji: "🧾", judul: "Karcis Parkir Hilang", tahun: 2020, kategori: "Misteri", cerita: "Ditemukan di saku jaket yang tidak pernah dipakai. Jam masuknya tertera, tetapi motornya tidak diingat parkir di mana. Sampai sekarang tidak ada yang tahu motor siapa." },
      { emoji: "💾", judul: "Flashdisk 2GB Misterius", tahun: 2018, kategori: "Misteri", cerita: "Berisi satu folder bernama \"FINAL_FIX_revisi_terakhir\" dan tidak ada yang berani membukanya. Laptop tiga orang berbeda menolak mengenalinya. Ia tetap disimpan dengan hormat." },
      { emoji: "📿", judul: "Gelang Event Kusut", tahun: 2023, kategori: "Nostalgia", cerita: "Gelang tanda masuk acara malam keakraban. Lengketnya sudah hilang, simpulnya kusut, tapi malam itu masih terasa hangat. Dipakai tiga hari tanpa dilepas." }
    ];

    // Gabungkan data awal dengan data donasi dari localStorage
    const artifacts = defaultArtifacts.concat(getDonations());
    const countInfo = document.getElementById("countInfo");
    const emptyMsg = document.getElementById("emptyMsg");
    let activeFilter = "Semua";

    // Render kartu ke grid sesuai filter aktif
    function render() {
      grid.innerHTML = "";
      const list = artifacts.filter(a => activeFilter === "Semua" || a.kategori === activeFilter);
      list.forEach(a => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "card";
        card.setAttribute("aria-label", "Buka detail " + a.judul);

        const vitrin = document.createElement("div");
        vitrin.className = "vitrin";
        vitrin.textContent = a.emoji;
        vitrin.setAttribute("aria-hidden", "true");

        const plakat = document.createElement("div");
        plakat.className = "plakat";
        const h3 = document.createElement("h3");
        h3.textContent = a.judul;
        const meta = document.createElement("p");
        meta.className = "meta";
        meta.textContent = "Ditemukan " + a.tahun;
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = a.kategori;
        plakat.append(h3, meta, tag);

        card.append(vitrin, plakat);
        card.addEventListener("click", () => openModal(a));
        grid.appendChild(card);
      });
      if (countInfo) countInfo.textContent = "Menampilkan " + list.length + " dari " + artifacts.length + " artefak";
      if (emptyMsg) emptyMsg.hidden = list.length > 0;
    }

    /*  4. Filter kategori real-time  */
    const filterBtns = document.querySelectorAll(".filter-btn");
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.toggle("active", b === btn));
        render();
      });
    });

    /*  5. Modal detail artefak  */
    const modal = document.getElementById("modal");
    const modalClose = document.getElementById("modalClose");
    let lastFocus = null;

    function openModal(a) {
      if (!modal) return;
      lastFocus = document.activeElement;
      document.getElementById("modalEmoji").textContent = a.emoji;
      document.getElementById("modalTitle").textContent = a.judul;
      document.getElementById("modalMeta").textContent = a.kategori + " · Ditemukan " + a.tahun;
      document.getElementById("modalStory").textContent = a.cerita;
      modal.hidden = false;
      document.body.style.overflow = "hidden"; // kunci scroll saat modal terbuka
      if (modalClose) modalClose.focus();
    }
    function closeModal() {
      if (!modal) return;
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    if (modal) {
      if (modalClose) modalClose.addEventListener("click", closeModal);
      modal.addEventListener("click", e => { if (e.target === modal) closeModal(); }); // klik area gelap
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
    }

    render();
  }

  /*  6. Form donasi (hanya di donasi.html)  */
  const form = document.getElementById("formDonasi");
  if (form) {
    const msg = document.getElementById("formMsg");
    form.addEventListener("submit", e => {
      e.preventDefault();
      const nama = form.nama.value.trim();
      const cerita = form.cerita.value.trim();
      const tahun = parseInt(form.tahun.value, 10);

      // Validasi sederhana
      if (!nama || !cerita || isNaN(tahun)) {
        msg.className = "form-msg error";
        msg.textContent = "Lengkapi nama barang, tahun, dan cerita terlebih dahulu.";
        return;
      }
      if (tahun < 1990 || tahun > 2026) {
        msg.className = "form-msg error";
        msg.textContent = "Tahun harus antara 1990 dan 2026.";
        return;
      }

      // Simpan artefak baru ke localStorage
      const donations = getDonations();
      donations.push({ emoji: form.emoji.value, judul: nama, tahun: tahun, kategori: form.kategori.value, cerita: cerita });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(donations));
      } catch (err) {
        msg.className = "form-msg error";
        msg.textContent = "Gagal menyimpan. Pastikan penyimpanan browser aktif.";
        return;
      }

      msg.className = "form-msg ok";
      msg.textContent = "Terima kasih! Artefak diterima. Mengarahkan ke ruang pameran...";
      form.reset();
      setTimeout(() => { window.location.href = "index.html"; }, 1500); // kembali ke pameran
    });
  }
});
