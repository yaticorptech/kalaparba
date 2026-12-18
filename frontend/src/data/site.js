// Core facts and settings for the site. Edit here; the pages pick it up.

export const site = {
  // Artists apply and pay on this site (see backend/). These two settings are
  // only used when that server is not running or cannot take payments: with a
  // Google Form link here the "Apply" buttons open the form, otherwise they
  // dial the organisers.
  registrationUrl: '',

  // Participation fees for Indian artists, in rupees. Charged when applying.
  // The artist's age on the day they apply decides the category.
  applicationFee: 1000, // senior category: 18 and above
  juniorFee: 500, // junior category: 10 to 17
  // Registration fee for the Mehendi competition (open to every age). Also in backend/settings.mjs.
  mehendiFee: 350,
  // Fee for a stall at Kadri Park for all three days. Also in backend/settings.mjs.
  stallFee: 3000,

  phone: '9071777241',
  phoneDisplay: '90717 77241',
  // Shown on the contact page and under every policy page. A payment provider
  // expects both on the site: fill them in before applying for live payments.
  // Leave one empty and the pages simply do not show that line.
  email: '',
  // The organisers' full postal address.
  address: {
    en: 'D. No. 4-1-21/21, Punik Studio, Adithya Commercial Complex, Near KSRTC Bus Stand, Bejai, Mangaluru, Dakshina Kannada, Karnataka 575004',
    kn: 'ಡಿ. ನಂ. 4-1-21/21, ಪುನಿಕ್ ಸ್ಟುಡಿಯೋ, ಆದಿತ್ಯ ಕಮರ್ಷಿಯಲ್ ಕಾಂಪ್ಲೆಕ್ಸ್, ಕೆಎಸ್‌ಆರ್‌ಟಿಸಿ ಬಸ್ ನಿಲ್ದಾಣದ ಹತ್ತಿರ, ಬಿಜೈ, ಮಂಗಳೂರು, ದಕ್ಷಿಣ ಕನ್ನಡ, ಕರ್ನಾಟಕ 575004',
  },

  // Local time in Mangaluru (IST).
  eventStart: '2027-01-08T09:30:00+05:30',
  eventEnd: '2027-01-10T21:00:00+05:30',
  applyDeadline: '2026-12-28T23:59:59+05:30',
  // Last moment to register for the Mehendi competition, which stays open after the art competition
  // has closed. Also in backend/settings.mjs; the day as the page words it is in src/data/mehendi.js.
  mehendiDeadline: '2027-01-06T23:59:59+05:30',
  // Last moment to register for the Golden Book of World Records event (free). Also in backend/settings.mjs.
  recordDeadline: '2026-12-28T23:59:59+05:30',

  // The venue on Google Maps: Kadri Park, Main Gate. The link is the organisers' own (it opens the
  // place in the Maps app, for directions); the embed is the same spot shown inside the page, in
  // the Visit section and in the footer.
  mapsEmbed: 'https://www.google.com/maps?q=Kadri+Park,+Main+Gate,+Mangaluru&ll=12.8882071,74.8559049&z=17&output=embed',
  mapsLink: 'https://maps.app.goo.gl/Gaw8ecQKWLt1Pw8v7',
}

// The organiser's logo, exported from 00007.PSD into public/brand/: the seal on
// its own, and the full Kannada line "ಶರಧಿ ಪ್ರತಿಷ್ಠಾನ (ರಿ) ಮಂಗಳೂರು ಆಯೋಜಿಸುವ".
// The lettering is dark, so the full line is always shown on white.
export const brand = {
  seal: '/brand/sharadhi-seal.png',
  // For the participation e-certificate (src/apply/certificate.js): the Kala Parba logo (Kannada
  // and English lettering with the emblem), the president's stamp with the signature, the S. L. Shet Jewellers & Diamond House
  // logo, the Government of Karnataka seal and the Karavali Utsava logo, all as the organisers sent
  // them. (The seal came as a small picture, 143 pixels across; the Karavali Utsava logo is the one
  // dated 2025.)
  kalaParbaLogo: '/brand/kala-parba-logo.png',
  karavaliUtsava: '/brand/karavali-utsava.png',
  karnatakaSeal: '/brand/karnataka-seal.png',
  presidentStamp: '/brand/president-stamp.png',
  slShet: '/brand/sl-shet.png',
  presents: '/brand/sharadhi-presents.png',
  presentsSize: [960, 182],
  // The developer's wordmark for the footer credit. The lettering is white, so it is only for dark backgrounds;
  // the e-certificate turns the white to ink before drawing it on its cream paper (src/apply/certificate.js).
  yaticorp: '/brand/yaticorp.png',
  yaticorpSize: [807, 96],
  yaticorpUrl: 'https://yaticorp.com',
}

// Drive file IDs of brand assets (all inside the "logo" folder on Drive).
export const assets = {
  emblem: '17qKmEX_KAyJ79FFFiCrap26VP8EBTEZ1', // logo=2027.PNG
  emblemColour: '1WQCqg3Nl_XxW14rmhFs6Lvfn1EwO-I3-', // logo=2027=2.PNG
  // kala.png holds two Kannada wordmarks stacked (orange, navy); we show one
  // at a time by cropping in CSS. Boxes are [x0, y0, x1, y1] on a 900x450 image.
  wordmark: {
    id: '1me-s9xZElGMFhVidzEjSgubcgUwZ3qqb',
    natural: [900, 450],
    orange: [80, 40, 846, 214],
    navy: [80, 218, 852, 394],
  },
  // 4x6 banner: the boat-of-paintings illustration sits on the right.
  banner: {
    id: '1pX2kh2naZ8qQuP2TP3KtD7vGGsVpEN9w',
    natural: [1500, 1000],
    art: [850, 172, 1500, 1000],
  },
}
