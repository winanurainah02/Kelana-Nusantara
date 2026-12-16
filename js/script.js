
/* ==========================================
   JELAJAH NUSANTARA
   JAVASCRIPT, DOM, JQUERY & AJAX
========================================== */


/* ==========================================
   1. VARIABEL DAN ARRAY
========================================== */

// Menyimpan seluruh data paket wisata
let daftarPaket = [];

let daftarPesanan = JSON.parse(
    localStorage.getItem("pesananWisata")
) || [];

let daftarPembatalan = JSON.parse(
    localStorage.getItem("pembatalanWisata")
) || [];


/* ==========================================
   2. FUNGSI FORMAT RUPIAH
========================================== */

function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}


/* ==========================================
   3. FUNGSI MENGAMBIL DATA AJAX
========================================== */

function ambilDataWisata() {

    $("#loading-message")
        .text("Sedang mengambil data paket wisata...");

    $.ajax({

        url: "data/paket-wisata.json",
        method: "GET",
        dataType: "json",

        success: function(data) {

            // Menyimpan data JSON ke array
            daftarPaket = data;

            // Menampilkan data ke halaman
            tampilkanPaket(daftarPaket);

            // Menampilkan jadwal perjalanan
            tampilkanJadwal(daftarPaket);

            // Mengisi pilihan paket pada formulir
            isiPilihanPaket(daftarPaket);

            $("#package-message")
                .text("Data paket wisata berhasil dimuat.");

        },

        error: function(xhr, status, error) {

            $("#loading-message").text(
                "Gagal memuat data wisata. Pastikan Live Server aktif dan file JSON tersedia."
            );

            console.error("Kesalahan AJAX:", error);

        }

    });

}


/* ==========================================
   4. MENAMPILKAN KARTU PAKET WISATA
========================================== */

function tampilkanPaket(data) {

    const container = $("#package-container");

    // Mengosongkan tampilan sebelumnya
    container.empty();

    if (data.length === 0) {

        container.html(
            "<p>Tidak ditemukan paket wisata yang sesuai.</p>"
        );

        return;

    }

    // Perulangan untuk setiap paket
    data.forEach(function(paket) {

        const kartu = `
            <article class="package-card">

                <img
                    src="${paket.gambar}"
                    alt="${paket.nama}"
                    loading="lazy"
                >

                <div class="package-info">

                    <h3>${paket.nama}</h3>

                    <p>📍 ${paket.lokasi}</p>

                    <p>🕒 ${paket.durasi}</p>

                    <p class="package-price">
                        ${formatRupiah(paket.harga)}
                    </p>

                    <button
                        type="button"
                        class="btn-primary detail-button"
                        data-id="${paket.id}"
                    >
                        Lihat Detail
                    </button>

                </div>

            </article>
        `;

        // Menambahkan kartu menggunakan jQuery
        container.append(kartu);

    });

}


/* ==========================================
   5. MENAMPILKAN JADWAL PERJALANAN
========================================== */

function tampilkanJadwal(data) {

    const container = $("#schedule-container");

    container.empty();

    data.forEach(function(paket) {

        let isiJadwal = "";

        paket.jadwal.forEach(function(item) {

            isiJadwal += `
                <p>
                    <strong>${item.hari}:</strong>
                    ${item.kegiatan}
                </p>
            `;

        });

        const kartuJadwal = `
            <article class="schedule-card">

                <h3>${paket.nama}</h3>

                <p>📍 ${paket.lokasi}</p>

                <p>🕒 ${paket.durasi}</p>

                ${isiJadwal}

            </article>
        `;

        container.append(kartuJadwal);

    });

}


/* ==========================================
   6. MENGISI PILIHAN PAKET PADA FORMULIR
========================================== */

function isiPilihanPaket(data) {

    const pilihan = $("#paket-wisata");

    pilihan.empty();

    pilihan.append(`
        <option value="">Pilih paket wisata</option>
    `);

    data.forEach(function(paket) {

        pilihan.append(`
            <option value="${paket.id}">
                ${paket.nama} - ${formatRupiah(paket.harga)}
            </option>
        `);

    });

}


/* ==========================================
   7. FITUR PENCARIAN WISATA
========================================== */

// Event click menggunakan jQuery
$("#search-button").on("click", function() {

    const destinasi = $("#search-destination")
        .val()
        .toLowerCase();

    const tanggal = $("#search-date").val();

    const jumlah = Number($("#search-travelers").val());

    let hasilPencarian = daftarPaket;

    // Percabangan untuk mencari destinasi
    if (destinasi !== "") {
hasilPencarian = hasilPencarian.filter(function(paket) {

    return paket.nama.toLowerCase().includes(destinasi) ||
           paket.lokasi.toLowerCase().includes(destinasi);

});
 }

    // Menampilkan hasil pencarian
    tampilkanPaket(hasilPencarian);

    $("#package-message").text(
        hasilPencarian.length +
        " paket ditemukan untuk " +
        jumlah +
        " peserta."
    );

    // Memeriksa tanggal pencarian
    if (tanggal !== "") {

        const tanggalDipilih = new Date(
            tanggal + "T00:00:00"
        );

        const hariIni = new Date();

        hariIni.setHours(0, 0, 0, 0);

        if (tanggalDipilih < hariIni) {

            $("#package-message").text(
                "Tanggal perjalanan tidak boleh sebelum hari ini."
            );

            return;

        }

    }

    // Mengarahkan pengguna ke hasil paket
    document.getElementById("paket").scrollIntoView({
        behavior: "smooth"
    });

});


/* ==========================================
   8. DETAIL PAKET WISATA
========================================== */

// Event click untuk tombol yang dibuat secara dinamis

/* ==========================================
   8. DETAIL PAKET WISATA
========================================== */

// Event click untuk tombol yang dibuat secara dinamis
$(document).on("click", ".detail-button", function() {

    const idPaket = Number($(this).attr("data-id"));

    let paket = null;

    // Mencari paket berdasarkan ID
    for (let i = 0; i < daftarPaket.length; i++) {

        if (daftarPaket[i].id === idPaket) {
            paket = daftarPaket[i];

            // Berhenti setelah paket ditemukan
            break;
        }
    }

    if (!paket) {
        console.log("Paket tidak ditemukan");
        return;
    }

    const daftarFasilitas = paket.fasilitas
        .map(function(fasilitas) {
            return `<li>${fasilitas}</li>`;
        })
        .join("");

    const detailHTML = `
        <div class="detail-overlay">

            <div class="detail-modal">

                <button type="button" class="close-detail">
                    &times;
                </button>

                <img src="${paket.gambar}" alt="${paket.nama}">

                <h2>${paket.nama}</h2>

                <p>📍 ${paket.lokasi}</p>

                <p>🕒 ${paket.durasi}</p>

                <p>${paket.deskripsi}</p>

                <h3>Fasilitas Paket</h3>

                <ul>${daftarFasilitas}</ul>

                <h3>Harga Paket</h3>

                <p class="package-price">
                    ${formatRupiah(paket.harga)} / orang
                </p>

                <button
                    type="button"
                    class="btn-primary pilih-paket"
                    data-id="${paket.id}"
                >
                    Pesan Paket Ini
                </button>

            </div>

        </div>
    `;

    $(".detail-overlay").remove();

    $("body").append(detailHTML);

    $(".detail-overlay").fadeIn(250);

});



/* ==========================================
   9. EVENT TOMBOL DETAIL
========================================== */

// Menutup detail paket
$(document).on("click", ".close-detail", function() {

    $(".detail-overlay").fadeOut(200, function() {

        $(this).remove();

    });

});


// Memilih paket dari detail
$(document).on("click", ".pilih-paket", function() {

    const id = $(this).attr("data-id");

    $("#paket-wisata").val(id);

    $(".detail-overlay").fadeOut(200, function() {

        $(this).remove();

    });

    document.getElementById("pemesanan").scrollIntoView({
        behavior: "smooth"
    });

});


/* ==========================================
   10. EVENT JQUERY MOUSE
========================================== */

// Efek saat mouse diarahkan ke kartu wisata
$(document).on("mouseenter", ".package-card", function() {

    $(this).css("border-color", "#75977B");

});

$(document).on("mouseleave", ".package-card", function() {

    $(this).css("border-color", "#E8EDE5");

});


/* ==========================================
   11. PENYIMPANAN LOCAL STORAGE
========================================== */

function simpanPesanan() {

    localStorage.setItem(
        "pesananWisata",
        JSON.stringify(daftarPesanan)
    );

}
// Menyimpan riwayat pembatalan
function simpanPembatalan() {
    localStorage.setItem(
        "pembatalanWisata",
        JSON.stringify(daftarPembatalan)
    );
}

// Memperbarui jumlah notifikasi
function perbaruiNotifikasi() {
    $("#count-booked").text(daftarPesanan.length);
    $("#count-cancelled").text(daftarPembatalan.length);

    const totalNotifikasi =
        daftarPesanan.length + daftarPembatalan.length;

    $("#notification-badge").text(totalNotifikasi);
}


/* ==========================================
   12. MENAMPILKAN DAFTAR PESANAN
========================================== */

function tampilkanPesanan() {

    const container = $("#order-container");

    container.empty();

    if (daftarPesanan.length === 0) {

        container.html(
            "<p>Belum ada data pemesanan.</p>"
        );

        return;

    }

    let tabel = `
        <table class="order-table">

            <thead>
                <tr>
                    <th>No.</th>
                    <th>Nama</th>
                    <th>Paket Wisata</th>
                    <th>Tanggal</th>
                    <th>Peserta</th>
                    <th>Total Harga</th>
                    <th>Aksi</th>
                </tr>
            </thead>

            <tbody>
    `;

    daftarPesanan.forEach(function(pesanan, index) {

        tabel += `
            <tr>

                <td>${index + 1}</td>

                <td>${pesanan.nama}</td>

                <td>${pesanan.namaPaket}</td>

                <td>${pesanan.tanggal}</td>

                <td>${pesanan.jumlah} orang</td>

                <td>${formatRupiah(pesanan.total)}</td>

                <td>
                    <button
    type="button"
    class="delete-button"
    data-index="${index}"
>
    Batalkan
</button>
                </td>

            </tr>
        `;

    });

    tabel += `
            </tbody>
        </table>
    `;

    container.html(tabel);

}


/* ==========================================
   13. VALIDASI DAN SUBMIT FORMULIR
========================================== */

// Menggunakan DOM dan addEventListener
const formPemesanan = document.getElementById("booking-form");

formPemesanan.addEventListener("submit", function(event) {

    // Mencegah halaman melakukan reload
    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();

    const email = document.getElementById("email").value.trim();

    const telepon = document.getElementById("telepon").value.trim();

    const idPaket = Number(
        document.getElementById("paket-wisata").value
    );

    const tanggal = document.getElementById("tanggal").value;

    const jumlah = Number(
        document.getElementById("jumlah").value
    );

    const catatan = document.getElementById("catatan").value.trim();


    // Validasi nama
    if (nama.length < 3) {

        tampilkanNotifikasi(
            "Nama lengkap minimal 3 karakter.",
            "error"
        );

        return;

    }


    // Validasi email
    const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!polaEmail.test(email)) {

        tampilkanNotifikasi(
            "Format email tidak valid.",
            "error"
        );

        return;

    }


    // Validasi nomor telepon
    const polaTelepon = /^08[0-9]{8,11}$/;

    if (!polaTelepon.test(telepon)) {

        tampilkanNotifikasi(
            "Nomor telepon harus diawali 08 dan terdiri dari 10-13 digit.",
            "error"
        );

        return;

    }


    // Validasi pilihan paket
    const paket = daftarPaket.find(function(item) {

        return item.id === idPaket;

    });

    if (!paket) {

        tampilkanNotifikasi(
            "Silakan pilih paket wisata terlebih dahulu.",
            "error"
        );

        return;

    }


    // Validasi tanggal
    if (!tanggal) {

        tampilkanNotifikasi(
            "Tanggal keberangkatan wajib diisi.",
            "error"
        );

        return;

    }

    const tanggalBerangkat = new Date(
        tanggal + "T00:00:00"
    );

    const hariIni = new Date();

    hariIni.setHours(0, 0, 0, 0);

    if (tanggalBerangkat < hariIni) {

        tampilkanNotifikasi(
            "Tanggal keberangkatan tidak boleh sudah berlalu.",
            "error"
        );

        return;

    }


    // Validasi jumlah peserta
    if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 20) {

        tampilkanNotifikasi(
            "Jumlah peserta harus antara 1 sampai 20 orang.",
            "error"
        );

        return;

    }


    // Menghitung total harga
    const totalHarga = paket.harga * jumlah;


    // Membuat objek pemesanan
    const pesananBaru = {

        id: Date.now(),

        nama: nama,

        email: email,

        telepon: telepon,

        idPaket: paket.id,

        namaPaket: paket.nama,

        tanggal: tanggal,

        jumlah: jumlah,

        total: totalHarga,

        catatan: catatan

    };


    // Menambahkan data ke array
    daftarPesanan.push(pesananBaru);

    // Menyimpan ke localStorage
    simpanPesanan();
    perbaruiNotifikasi();

    // Memperbarui tampilan
    tampilkanPesanan();

   // Menampilkan notifikasi pendaftaran berhasil
tampilkanNotifikasi(
    "Selamat! Pendaftaran paket wisata berhasil. Total pembayaran: " +
    formatRupiah(totalHarga),
    "success"
);

    // Mengosongkan formulir
    formPemesanan.reset();

    // Mengarahkan ke daftar pesanan
    document.getElementById("daftar-pesanan").scrollIntoView({
        behavior: "smooth"
    });

});


/* ==========================================
   14. FUNGSI NOTIFIKASI
========================================== */

function tampilkanNotifikasi(pesan, jenis) {

    const notifikasi = $("#notification");

    notifikasi
        .removeClass("success error")
        .addClass(jenis)
        .text(pesan)
        .stop(true, true)
        .slideDown(250);

}


/* ==========================================
   15. MENGHAPUS DATA PEMESANAN
========================================== */

// Event dinamis menggunakan jQuery .on()
$(document).on("click", ".delete-button", function() {

    const index = Number($(this).attr("data-index"));

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= daftarPesanan.length
    ) {
        return;
    }

    const konfirmasi = confirm(
    "Apakah kamu yakin ingin membatalkan pemesanan wisata ini?"
);

    if (!konfirmasi) return;

    // Memindahkan pesanan ke riwayat pembatalan
const pesananDibatalkan = daftarPesanan[index];

daftarPembatalan.push({
    ...pesananDibatalkan,
    tanggalPembatalan: new Date().toLocaleString("id-ID")
});

// Menghapus dari daftar pesanan aktif
daftarPesanan.splice(index, 1);

// Menyimpan kedua data
simpanPesanan();
simpanPembatalan();

// Memperbarui tampilan
tampilkanPesanan();
perbaruiNotifikasi();

    tampilkanNotifikasi(
        "Data pemesanan berhasil dibatalkan.",
        "success"
    );

});


/* ==========================================
   16. EVENT INPUT JQUERY
========================================== */

// Contoh event input untuk nama
$("#nama").on("input", function() {

    const panjangNama = $(this).val().trim().length;

    if (panjangNama > 0 && panjangNama < 3) {

        $(this).css("border-color", "#C94B4B");

    } else {

        $(this).css("border-color", "#75977B");

    }

});


/* ==========================================
   17. INISIALISASI WEBSITE
========================================== */

$(document).ready(function() {

    // Mengambil data paket dari JSON
    ambilDataWisata();

    // Menampilkan data pesanan tersimpan
    tampilkanPesanan();
    perbaruiNotifikasi();

    // Menetapkan tanggal minimal hari ini
    const inputTanggal = document.getElementById("tanggal");

    const hariIni = new Date();

    const tahun = hariIni.getFullYear();

    const bulan = String(
        hariIni.getMonth() + 1
    ).padStart(2, "0");

    const hari = String(
        hariIni.getDate()
    ).padStart(2, "0");

    inputTanggal.min = `${tahun}-${bulan}-${hari}`;

    console.log("Kelana Nusantara berhasil dijalankan.");

});

// Membuka dan menutup panel notifikasi
$("#notification-button").on("click", function() {
    $("#notification-panel").stop(true, true).slideToggle(200);
});

// Menutup panel ketika pengguna klik di luar notifikasi
$(document).on("click", function(event) {
    if (!$(event.target).closest(".notification-wrapper").length) {
        $("#notification-panel").slideUp(200);
    }
});
