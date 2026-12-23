/**
 * Single source of truth for Satoe Hati Community (Duri, Riau).
 * Update phone numbers, Instagram handle, address, batch dates, or photo paths here —
 * changes propagate automatically across the entire website.
 */

export interface FaqItem {
  question: string;
  answer: string;
}

export interface MentorInfo {
  name: string;
  role: string;
  headline: string;
  bio: string[];
  principles: { title: string; detail: string }[];
  experienceNote: string;
}

export interface SiteConfig {
  brandName: string;
  shortName: string;
  initials: string;
  locationLabel: string;
  city: string;
  tagline: string;
  coachName: string;
  waNumber: string; // digits only with country code, e.g. "6281234567890"
  waDisplay: string;
  instagramHandle: string;
  instagramUrl: string;
  clubAddress: string;
  clubHours: string;
  googleMapsUrl: string;
  photos: {
    profile: string | null; // e.g. "/images/profile.jpg"
    club: string | null; // e.g. "/images/club.jpg"
    biaScale: string | null; // e.g. "/images/bia-scale.jpg"
  };
  mentor: MentorInfo;
  faq: FaqItem[];
  compliance: {
    distributorDisclosure: string;
    calculatorDisclaimer: string;
    resultDisclaimer: string;
  };
}

export const SITE: SiteConfig = {
  brandName: 'Satoe Hati Community',
  shortName: 'Satoe Hati',
  initials: 'SH',
  locationLabel: 'Komunitas Hidup Sehat · Duri, Riau',
  city: 'Duri, Riau',
  tagline:
    'Tempat kumpul santai untuk mulai hidup lebih sehat bareng teman seperjuangan — praktis, ramah pemula, dan tanpa diet menyiksa.',
  coachName: 'Coach Satoe Hati',
  // TODO: ganti dengan nomor WhatsApp asli (format 628xxxxxxxxxx)
  waNumber: '6281234567890',
  waDisplay: '0812 3456 7890',
  // TODO: ganti dengan handle Instagram asli
  instagramHandle: '@satoehaticommunity',
  instagramUrl: 'https://instagram.com/satoehaticommunity',
  // Lokasi Google Maps asli
  clubAddress: 'Satoe Hati Healthy Nutrition Cafe, Duri, Riau',
  clubHours: 'Senin – Sabtu · 07.00 – 11.00 WIB (silakan konfirmasi via WhatsApp)',
  googleMapsUrl: 'https://maps.app.goo.gl/PPUaR6bvDAChazPA9',
  photos: {
    profile: null,
    club: null,
    biaScale: null,
  },
  // TODO: sesuaikan nama, cerita singkat, dan pengalaman asli Ibu
  mentor: {
    name: 'Bunda Satoe Hati',
    role: 'Pembimbing Komunitas · Duri, Riau',
    headline: 'Teman seperjuangan, bukan sekadar instruktur diet.',
    bio: [
      'Berawal dari keinginan sederhana untuk punya ruang berkumpul yang hangat di Duri, Satoe Hati Healthy Nutrition Cafe hadir supaya siapa pun bisa mulai membangun kebiasaan makan sehat tanpa merasa sendirian.',
      'Di sini tidak ada aturan makan yang menyiksa atau janji hasil instan. Fokus kita selalu pada langkah kecil yang realistis untuk jadwal ibu rumah tangga maupun pekerja — supaya badan terasa lebih ringan dan bertenaga setiap hari.',
    ],
    principles: [
      {
        title: 'Ramah pemula & jadwal sibuk',
        detail: 'Panduan makan disesuaikan dengan aktivitas nyata sehari-hari — tetap bisa makan bareng keluarga.',
      },
      {
        title: 'Didampingi, bukan dibiarkan',
        detail: 'Setiap peserta punya tempat bertanya, berbagi progres, dan saling menyemangati saat motivasi sedang turun.',
      },
      {
        title: 'Terbuka sejak awal',
        detail: 'Semua alur program, jadwal, dan opsi paket nutrisi dijelaskan dengan jujur sebelum kamu memutuskan bergabung.',
      },
    ],
    experienceNote: 'Melayani komunitas sehat secara langsung di Duri, Riau maupun pendampingan online.',
  },
  faq: [
    {
      question: 'Apakah program ini gratis atau berbayar?',
      answer:
        'Konsultasi awal dan alat Cek Berat Badan Ideal di website ini 100% gratis. Untuk mengikuti Tantangan 15 Hari berpendampingan, tersedia opsi paket nutrisi praktis dan panduan pola makan. Detail lengkap dijelaskan secara terbuka saat kamu chat via WhatsApp sebelum memutuskan ikut.',
    },
    {
      question: 'Aman nggak kalau ikut dekat bulan Ramadhan / puasa?',
      answer:
        'Justru tujuan Batch 1 (5–19 Januari 2027) adalah merapikan kebiasaan makan sebelum Ramadhan tiba. Pola makan disusun seimbang dengan fokus protein, serat, dan hidrasi — bukan diet kelaparan. Jika punya kondisi medis khusus atau sedang hamil/menyusui, selalu konsultasikan dulu ke dokter.',
    },
    {
      question: 'Kalau nggak suka olahraga berat atau sibuk urus rumah, bisa ikut?',
      answer:
        'Bisa banget. Fokus utama program ini sekitar 80% di pola makan rumahan yang praktis dan kebiasaan minum air. Aktivitas fisik cukup gerakan ringan yang bisa dilakukan dari rumah sesuai waktu kamu.',
    },
    {
      question: 'Kenapa penilaian lomba pakai persentase (%), bukan kilogram?',
      answer:
        'Supaya adil untuk semua berat badan awal. Peserta dengan berat awal berbeda tetap punya peluang yang sama karena dinilai dari persentase perubahan berat badan dan konsistensi laporan harian.',
    },
    {
      question: 'Apa bedanya cek online dengan timbang langsung di Duri?',
      answer:
        'Kalkulator online memperkirakan berat badan ideal dan kebutuhan kalori harian dari tinggi, berat, usia, dan aktivitas. Untuk mengetahui komposisi tubuh seperti persentase lemak tubuh, massa otot, dan lemak perut (visceral fat), kamu bisa mampir langsung untuk cek timbang BIA di Satoe Hati Community, Duri.',
    },
  ],
  compliance: {
    distributorDisclosure: 'Distributor Independen Herbalife',
    calculatorDisclaimer:
      'Hasil kalkulator ini adalah perkiraan edukasi berdasarkan rumus standar (WHO & Mifflin-St Jeor), bukan diagnosis medis.',
    resultDisclaimer:
      'Hasil setiap individu bervariasi, bergantung pada pola makan, metabolisme, dan aktivitas fisik masing-masing.',
  },
};

export function buildWaUrl(message: string): string {
  return `https://wa.me/${SITE.waNumber}?text=${encodeURIComponent(message)}`;
}

export function defaultConsultationUrl(): string {
  return buildWaUrl(
    `Halo ${SITE.coachName}, saya mau tanya-tanya soal komunitas Satoe Hati dan program Tantangan 15 Hari Menuju Lebaran 2027.`
  );
}
