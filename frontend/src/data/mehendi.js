// Wording for the Mehendi competition: its section on the page, its registration
// form, the payment step and the receipt. Each entry is { en, kn }.
// The fee and the last date (`mehendiDeadline`) are in src/data/site.js (and
// backend/settings.mjs); the last date is later than the art competition's.
// The competition is on Sunday, 10 January 2027, from 2:30 to 4:00 PM: the card, the form, the
// receipt and the Sunday programme (src/data/programme.js) all name that day and time.

// For a competition at the venue whose day and time the organisers have not given yet. The
// Rangoli competition uses these three as they are; the Mehendi competition has its own, below.
export const venueNote = {
  en: 'The day and time of the competition, and its guidelines, will be shared shortly.',
  kn: 'ಸ್ಪರ್ಧೆಯ ದಿನ, ಸಮಯ ಮತ್ತು ನಿಯಮಗಳನ್ನು ಶೀಘ್ರದಲ್ಲೇ ತಿಳಿಸಲಾಗುವುದು.',
}
export const venueContactHint = {
  en: 'The organisers use these to send you the guidelines and the day and time.',
  kn: 'ನಿಯಮಗಳು, ದಿನ ಮತ್ತು ಸಮಯ ತಿಳಿಸಲು ಆಯೋಜಕರು ಇವುಗಳನ್ನು ಬಳಸುತ್ತಾರೆ.',
}
// The cash prizes, the same in the Mehendi and the Rangoli competition: ₹3,000, ₹2,000 and ₹1,000.
// As a fact on the card, and as a sentence for the receipt.
export const venuePrizes = {
  fact: {
    key: 'prizes',
    // \u00a0 keeps each place on one line with its amount when the line wraps.
    en: { label: 'Cash prizes', value: '1st\u00a0₹3,000 · 2nd\u00a0₹2,000 · 3rd\u00a0₹1,000' },
    kn: { label: 'ನಗದು ಬಹುಮಾನ', value: 'ಪ್ರಥಮ\u00a0₹3,000 · ದ್ವಿತೀಯ\u00a0₹2,000 · ತೃತೀಯ\u00a0₹1,000' },
  },
  step: {
    en: 'The cash prizes are ₹3,000 for 1st place, ₹2,000 for 2nd and ₹1,000 for 3rd.',
    kn: 'ನಗದು ಬಹುಮಾನಗಳು: ಪ್ರಥಮ ₹3,000, ದ್ವಿತೀಯ ₹2,000, ತೃತೀಯ ₹1,000.',
  },
}
export const venueSteps = [
  {
    en: 'The organisers will share the competition guidelines, with the day and time, shortly.',
    kn: 'ಸ್ಪರ್ಧೆಯ ನಿಯಮಗಳು, ದಿನ ಮತ್ತು ಸಮಯವನ್ನು ಆಯೋಜಕರು ಶೀಘ್ರದಲ್ಲೇ ತಿಳಿಸುತ್ತಾರೆ.',
  },
  {
    en: 'Come to Kadri Park, Mangaluru, on the day of the competition with your registration number.',
    kn: 'ಸ್ಪರ್ಧೆಯ ದಿನ ನಿಮ್ಮ ನೋಂದಣಿ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ಗೆ ಬನ್ನಿ.',
  },
]

export const mehendi = {
  eyebrow: { en: 'Calling all mehendi artists', kn: 'ಮೆಹೆಂದಿ ಕಲಾವಿದರಿಗೆ ಆಹ್ವಾನ' },
  title: { en: 'Mehendi Competition', kn: 'ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆ' },
  accent: { en: 'Mehendi', kn: 'ಮೆಹೆಂದಿ' },
  lead: {
    en: 'Showcase your creativity and skill at the three-day Kala Parba at Kadri Park, Mangaluru. Compete with talented mehendi artists and win cash prizes of ₹3,000, ₹2,000 and ₹1,000.',
    kn: 'ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ನಡೆಯುವ ಮೂರು ದಿನಗಳ ಕಲಾಪರ್ಬದಲ್ಲಿ ನಿಮ್ಮ ಸೃಜನಶೀಲತೆ ಮತ್ತು ಕೌಶಲ್ಯವನ್ನು ಪ್ರದರ್ಶಿಸಿ. ಪ್ರತಿಭಾವಂತ ಮೆಹೆಂದಿ ಕಲಾವಿದರೊಂದಿಗೆ ಸ್ಪರ್ಧಿಸಿ, ₹3,000, ₹2,000 ಮತ್ತು ₹1,000 ನಗದು ಬಹುಮಾನ ಗೆಲ್ಲಿ.',
  },
  invite: { en: 'Spread the word and invite your talented friends!', kn: 'ಈ ಸುದ್ದಿಯನ್ನು ಹಂಚಿ, ನಿಮ್ಮ ಪ್ರತಿಭಾವಂತ ಗೆಳೆಯರನ್ನೂ ಆಹ್ವಾನಿಸಿ!' },

  // The card beside the heading.
  name: { en: 'Mehendi competition', kn: 'ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆ' },
  who: { en: 'Open to all', kn: 'ಎಲ್ಲರಿಗೂ ಮುಕ್ತ' },
  feeLabel: { en: 'Registration fee', kn: 'ನೋಂದಣಿ ಶುಲ್ಕ' },
  facts: [
    { key: 'where', en: { label: 'Where', value: 'Kadri Park, Mangaluru' }, kn: { label: 'ಸ್ಥಳ', value: 'ಕದ್ರಿ ಪಾರ್ಕ್, ಮಂಗಳೂರು' } },
    { key: 'when', en: { label: 'When', value: 'Sunday, 10 January 2027, 2:30 to 4:00 PM' }, kn: { label: 'ಯಾವಾಗ', value: '2027ರ ಜನವರಿ 10, ಭಾನುವಾರ, ಮಧ್ಯಾಹ್ನ 2:30ರಿಂದ 4:00' } },
    venuePrizes.fact,
    // A certificate from the organisers, not the online e-certificate of the art competition.
    { key: 'certificate', en: { label: 'Certificate', value: 'A certificate will be provided' }, kn: { label: 'ಪ್ರಮಾಣಪತ್ರ', value: 'ಪ್ರಮಾಣಪತ್ರ ನೀಡಲಾಗುವುದು' } },
    { key: 'register', en: { label: 'Registration', value: 'Online only, and compulsory' }, kn: { label: 'ನೋಂದಣಿ', value: 'ಆನ್‌ಲೈನ್ ಮಾತ್ರ, ಕಡ್ಡಾಯ' } },
    // Cones are not given at the venue: every artist comes with their own.
    { key: 'bring', en: { label: 'What to bring', value: 'Your own mehendi cones' }, kn: { label: 'ಏನು ತರಬೇಕು', value: 'ನಿಮ್ಮದೇ ಮೆಹೆಂದಿ ಕೋನ್‌ಗಳು' } },
  ],
  // The day, the time and the prizes are given above; only the guidelines still follow.
  note: {
    en: 'The guidelines of the competition will be shared shortly.',
    kn: 'ಸ್ಪರ್ಧೆಯ ನಿಯಮಗಳನ್ನು ಶೀಘ್ರದಲ್ಲೇ ತಿಳಿಸಲಾಗುವುದು.',
  },
  deadlineLabel: { en: 'Last date to register', kn: 'ನೋಂದಣಿಗೆ ಕೊನೆಯ ದಿನ' },
  // The day in `site.mehendiDeadline`, as the card shows it.
  deadline: { en: '6 January 2027', kn: '6 ಜನವರಿ 2027' },
  closed: { en: 'Registration has closed', kn: 'ನೋಂದಣಿ ಮುಕ್ತಾಯವಾಗಿದೆ' },

  form: {
    title: { en: 'Mehendi competition registration', kn: 'ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆ ನೋಂದಣಿ' },
    about: {
      en: (fee) => `Mehendi Competition at Kadri Park, Mangaluru, on Sunday, 10 January 2027, from 2:30 to 4:00 PM, during Kala Parba. Fill in your details and pay the registration fee of ${fee} to take part. Bring your own mehendi cones to the competition.`,
      kn: (fee) => `ಕಲಾಪರ್ಬದ ವೇಳೆ, 2027ರ ಜನವರಿ 10ರ ಭಾನುವಾರ ಮಧ್ಯಾಹ್ನ 2:30ರಿಂದ 4:00ರವರೆಗೆ ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆ. ಭಾಗವಹಿಸಲು ನಿಮ್ಮ ವಿವರ ತುಂಬಿ, ${fee} ನೋಂದಣಿ ಶುಲ್ಕ ಪಾವತಿಸಿ. ಸ್ಪರ್ಧೆಗೆ ನಿಮ್ಮದೇ ಮೆಹೆಂದಿ ಕೋನ್‌ಗಳನ್ನು ತನ್ನಿ.`,
    },
    groups: {
      artist: { en: 'The artist', kn: 'ಕಲಾವಿದರ ವಿವರ' },
      contact: { en: 'How to reach you', kn: 'ಸಂಪರ್ಕ ವಿವರ' },
      contactHint: { en: 'The organisers use these to send you the guidelines.', kn: 'ನಿಯಮಗಳನ್ನು ತಿಳಿಸಲು ಆಯೋಜಕರು ಇವುಗಳನ್ನು ಬಳಸುತ್ತಾರೆ.' },
    },
    nameHint: { en: 'The name of the artist taking part.', kn: 'ಭಾಗವಹಿಸುವ ಕಲಾವಿದರ ಹೆಸರು.' },
    feeNote: {
      en: 'Paid through Razorpay by UPI, card or net banking. Your registration is complete once the fee is paid.',
      kn: 'ರೇಜರ್‌ಪೇ ಮೂಲಕ UPI, ಕಾರ್ಡ್ ಅಥವಾ ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್‌ನಲ್ಲಿ ಪಾವತಿ. ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರ ನಿಮ್ಮ ನೋಂದಣಿ ಪೂರ್ಣವಾಗುತ್ತದೆ.',
    },
    agree: {
      en: 'I am registering for the Mehendi Competition at Kala Parba 2027 and accept the rules of the competition. If the artist is under 18, a parent or guardian agrees to this registration and payment.',
      kn: 'ನಾನು ಕಲಾಪರ್ಬ 2027ರ ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆಗೆ ನೋಂದಾಯಿಸುತ್ತಿದ್ದೇನೆ ಮತ್ತು ಸ್ಪರ್ಧೆಯ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೇನೆ. ಕಲಾವಿದರು 18 ವರ್ಷದೊಳಗಿನವರಾಗಿದ್ದರೆ, ಈ ನೋಂದಣಿ ಮತ್ತು ಪಾವತಿಗೆ ಪೋಷಕರ ಒಪ್ಪಿಗೆ ಇದೆ.',
    },
    submit: { en: (fee) => `Register and pay ${fee}`, kn: (fee) => `ನೋಂದಾಯಿಸಿ, ${fee} ಪಾವತಿಸಿ` },
    sending: { en: 'Sending your registration…', kn: 'ನೋಂದಣಿ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…' },
    closedError: { en: 'Registration has closed.', kn: 'ನೋಂದಣಿ ಮುಕ್ತಾಯವಾಗಿದೆ.' },
    duplicate: {
      en: 'This mobile number already has a paid registration for the Mehendi competition. Use “Check your status” to see it.',
      kn: 'ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯಿಂದ ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆಗೆ ಈಗಾಗಲೇ ಶುಲ್ಕ ಪಾವತಿಸಿದ ನೋಂದಣಿ ಇದೆ. ಅದನ್ನು ನೋಡಲು “ಸ್ಥಿತಿ ನೋಡಿ” ಬಳಸಿ.',
    },
  },

  pay: {
    heading: { en: 'Pay the fee to complete your registration', kn: 'ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಲು ಶುಲ್ಕ ಪಾವತಿಸಿ' },
    pending: {
      en: 'Your registration is not complete yet. It is complete only when the fee is paid.',
      kn: 'ನಿಮ್ಮ ನೋಂದಣಿ ಇನ್ನೂ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ. ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರವೇ ಅದು ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.',
    },
    description: { en: 'Mehendi competition registration fee', kn: 'ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆ ನೋಂದಣಿ ಶುಲ್ಕ' },
    // Shown when the form is opened again on a device that has a registration waiting for its fee.
    resumed: {
      en: (name) => `A registration for ${name} was filled in on this device, and its fee has not been paid yet.`,
      kn: (name) => `ಈ ಸಾಧನದಲ್ಲಿ ${name} ಅವರ ಹೆಸರಿನಲ್ಲಿ ನೋಂದಣಿ ತುಂಬಲಾಗಿದೆ; ಅದರ ಶುಲ್ಕ ಇನ್ನೂ ಪಾವತಿಯಾಗಿಲ್ಲ.`,
    },
    freshHeading: { en: 'Want to fill in a new registration instead?', kn: 'ಬದಲಿಗೆ ಹೊಸ ನೋಂದಣಿ ತುಂಬಬೇಕೆ?' },
    freshBody: {
      en: 'For another artist, or to start again from the beginning. The unpaid registration above will not be counted.',
      kn: 'ಬೇರೆ ಕಲಾವಿದರಿಗಾಗಿ, ಅಥವಾ ಮೊದಲಿನಿಂದ ಆರಂಭಿಸಲು. ಮೇಲಿನ ಶುಲ್ಕ ಪಾವತಿಯಾಗದ ನೋಂದಣಿಯನ್ನು ಪರಿಗಣಿಸಲಾಗುವುದಿಲ್ಲ.',
    },
    fresh: { en: 'Fill in a new registration', kn: 'ಹೊಸ ನೋಂದಣಿ ತುಂಬಿ' },
  },

  done: {
    stamp: { en: 'Registered', kn: 'ನೋಂದಣಿ' },
    heading: { en: 'You are registered', kn: 'ನೋಂದಣಿ ಪೂರ್ಣಗೊಂಡಿದೆ' },
    reference: { en: 'Your registration number', kn: 'ನಿಮ್ಮ ನೋಂದಣಿ ಸಂಖ್ಯೆ' },
    keep: {
      en: 'Write this down or take a screenshot, and bring it with you to the competition. With your mobile number it also shows your registration under “Check your status”.',
      kn: 'ಇದನ್ನು ಬರೆದಿಟ್ಟುಕೊಳ್ಳಿ ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ತೆಗೆದುಕೊಳ್ಳಿ; ಸ್ಪರ್ಧೆಗೆ ಬರುವಾಗ ತನ್ನಿ. ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ “ಸ್ಥಿತಿ ನೋಡಿ” ಅಡಿಯಲ್ಲಿ ನಿಮ್ಮ ನೋಂದಣಿಯನ್ನೂ ಇದು ತೋರಿಸುತ್ತದೆ.',
    },
    steps: [
      {
        en: 'The competition is on Sunday, 10 January 2027, from 2:30 to 4:00 PM. The organisers will share the guidelines shortly.',
        kn: 'ಸ್ಪರ್ಧೆಯು 2027ರ ಜನವರಿ 10ರ ಭಾನುವಾರ ಮಧ್ಯಾಹ್ನ 2:30ರಿಂದ 4:00ರವರೆಗೆ ನಡೆಯುತ್ತದೆ. ನಿಯಮಗಳನ್ನು ಆಯೋಜಕರು ಶೀಘ್ರದಲ್ಲೇ ತಿಳಿಸುತ್ತಾರೆ.',
      },
      {
        en: 'Come to Kadri Park, Mangaluru, that day with your registration number and your own mehendi cones.',
        kn: 'ಆ ದಿನ ನಿಮ್ಮ ನೋಂದಣಿ ಸಂಖ್ಯೆ ಮತ್ತು ನಿಮ್ಮದೇ ಮೆಹೆಂದಿ ಕೋನ್‌ಗಳೊಂದಿಗೆ ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ಗೆ ಬನ್ನಿ.',
      },
      {
        en: `${venuePrizes.step.en} A certificate will be provided by the organisers; it is not issued online.`,
        kn: `${venuePrizes.step.kn} ಪ್ರಮಾಣಪತ್ರವನ್ನು ಆಯೋಜಕರು ನೀಡುತ್ತಾರೆ; ಅದು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಸಿಗುವುದಿಲ್ಲ.`,
      },
    ],
  },

  // Under "Check your status": there is no jury selection to report, only that the artist is in.
  status: {
    label: { en: 'Competition', kn: 'ಸ್ಪರ್ಧೆ' },
    registered: { en: 'Registered for the Mehendi competition', kn: 'ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆಗೆ ನೋಂದಣಿಯಾಗಿದೆ' },
  },
}
