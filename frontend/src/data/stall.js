// Wording for stall booking: its section on the page, its registration form, the
// payment step and the receipt. Each entry is { en, kn }.
// The stalls are for mehendi: for mehendi artists to showcase their mehendi art. The heading,
// the card, the form and the terms page all say so.
// The fee is in src/data/site.js (and backend/settings.mjs); the last date is the
// same as the art competition's (`apply.deadline` in src/data/content.js).
import { site } from './site'

export const stall = {
  eyebrow: { en: 'Stalls for mehendi artists', kn: 'ಮೆಹೆಂದಿ ಕಲಾವಿದರಿಗೆ ಮಳಿಗೆಗಳು' },
  title: { en: 'Set up your Mehendi Stall', kn: 'ನಿಮ್ಮ ಮೆಹೆಂದಿ ಮಳಿಗೆ ತೆರೆಯಿರಿ' },
  accent: { en: 'Mehendi Stall', kn: 'ಮೆಹೆಂದಿ ಮಳಿಗೆ' },
  lead: {
    en: 'Kala Parba is a grand three-day event at Kadri Park, Mangaluru. These stalls are for mehendi artists: set up yours to showcase your mehendi art, reach new customers and promote your business.',
    kn: 'ಕಲಾಪರ್ಬ ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ನಡೆಯುವ ಮೂರು ದಿನಗಳ ಅದ್ದೂರಿ ಕಾರ್ಯಕ್ರಮ. ಈ ಮಳಿಗೆಗಳು ಮೆಹೆಂದಿ ಕಲಾವಿದರಿಗಾಗಿ: ನಿಮ್ಮ ಮಳಿಗೆ ತೆರೆದು ನಿಮ್ಮ ಮೆಹೆಂದಿ ಕಲೆಯನ್ನು ಪ್ರದರ್ಶಿಸಿ, ಹೊಸ ಗ್ರಾಹಕರನ್ನು ತಲುಪಿ, ನಿಮ್ಮ ವ್ಯವಹಾರವನ್ನು ಬೆಳೆಸಿ.',
  },
  invite: { en: 'Limited stalls available. Register early!', kn: 'ಮಳಿಗೆಗಳು ಸೀಮಿತ. ಬೇಗ ನೋಂದಾಯಿಸಿ!' },

  // The card beside the heading.
  name: { en: 'Mehendi stall booking', kn: 'ಮೆಹೆಂದಿ ಮಳಿಗೆ ನೋಂದಣಿ' },
  who: { en: 'All three days', kn: 'ಮೂರೂ ದಿನಗಳಿಗೆ' },
  feeLabel: { en: 'Stall fee', kn: 'ಮಳಿಗೆ ಶುಲ್ಕ' },
  facts: [
    // What the stalls are for, first of all.
    { key: 'for', en: { label: 'Stall for', value: 'Mehendi: showcase your mehendi art' }, kn: { label: 'ಮಳಿಗೆ ಯಾವುದಕ್ಕೆ', value: 'ಮೆಹೆಂದಿ: ನಿಮ್ಮ ಮೆಹೆಂದಿ ಕಲೆಯನ್ನು ಪ್ರದರ್ಶಿಸಿ' } },
    { key: 'where', en: { label: 'Where', value: 'Kadri Park, Mangaluru' }, kn: { label: 'ಸ್ಥಳ', value: 'ಕದ್ರಿ ಪಾರ್ಕ್, ಮಂಗಳೂರು' } },
    { key: 'when', en: { label: 'When', value: '8 to 10 January 2027' }, kn: { label: 'ಯಾವಾಗ', value: '2027ರ ಜನವರಿ 8ರಿಂದ 10' } },
    // The organisers put up no stall: what is booked is a space, with a table and a chair on it.
    { key: 'provided', en: { label: 'Provided', value: 'Space only, with one table and one chair' }, kn: { label: 'ಒದಗಿಸಲಾಗುವುದು', value: 'ಸ್ಥಳ ಮಾತ್ರ, ಒಂದು ಮೇಜು ಮತ್ತು ಒಂದು ಕುರ್ಚಿಯೊಂದಿಗೆ' } },
    {
      key: 'food',
      en: { label: 'Complimentary', value: 'Breakfast, lunch and evening tea on all three days' },
      kn: { label: 'ಉಚಿತವಾಗಿ', value: 'ಮೂರೂ ದಿನ ಉಪಾಹಾರ, ಮಧ್ಯಾಹ್ನದ ಊಟ ಮತ್ತು ಸಂಜೆಯ ಚಹಾ' },
    },
    {
      key: 'visitors',
      en: { label: 'Expected visitors', value: 'About 15,000 to 20,000, or more' },
      kn: { label: 'ನಿರೀಕ್ಷಿತ ಸಂದರ್ಶಕರು', value: 'ಸುಮಾರು 15,000ದಿಂದ 20,000 ಅಥವಾ ಹೆಚ್ಚು' },
    },
    { key: 'register', en: { label: 'Booking', value: 'Online, on this website' }, kn: { label: 'ನೋಂದಣಿ', value: 'ಆನ್‌ಲೈನ್, ಈ ಜಾಲತಾಣದಲ್ಲಿ' } },
  ],
  note: {
    en: `A stall structure is not provided: you get a space at the venue with one table and one chair. Want to know more before you book? Call the organisers on ${site.phoneDisplay}.`,
    kn: `ಮಳಿಗೆಯ ರಚನೆಯನ್ನು (ಸ್ಟಾಲ್) ಒದಗಿಸುವುದಿಲ್ಲ: ಒಂದು ಮೇಜು ಮತ್ತು ಒಂದು ಕುರ್ಚಿಯೊಂದಿಗೆ ಸ್ಥಳವನ್ನು ಮಾತ್ರ ನೀಡಲಾಗುವುದು. ನೋಂದಾಯಿಸುವ ಮೊದಲು ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕೆ? ಆಯೋಜಕರಿಗೆ ${site.phoneDisplay} ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.`,
  },
  deadlineLabel: { en: 'Last date to book', kn: 'ನೋಂದಣಿಗೆ ಕೊನೆಯ ದಿನ' },
  closed: { en: 'Stall booking has closed', kn: 'ಮಳಿಗೆ ನೋಂದಣಿ ಮುಕ್ತಾಯವಾಗಿದೆ' },
  button: { en: 'Book a stall', kn: 'ಮಳಿಗೆ ಕಾಯ್ದಿರಿಸಿ' },

  form: {
    title: { en: 'Mehendi stall registration', kn: 'ಮೆಹೆಂದಿ ಮಳಿಗೆ ನೋಂದಣಿ' },
    about: {
      en: (fee) => `A space for your mehendi stall at Kala Parba, Kadri Park, Mangaluru, for all three days: 8 to 10 January 2027. The stalls are for mehendi artists, to showcase their mehendi art. You get the space with one table and one chair; a stall structure is not provided. Fill in your details and pay the stall fee of ${fee} to book it.`,
      kn: (fee) => `ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ಕಲಾಪರ್ಬದ ಮೂರೂ ದಿನಗಳಿಗೆ (2027ರ ಜನವರಿ 8ರಿಂದ 10) ನಿಮ್ಮ ಮೆಹೆಂದಿ ಮಳಿಗೆಗೆ ಸ್ಥಳ. ಈ ಮಳಿಗೆಗಳು ಮೆಹೆಂದಿ ಕಲಾವಿದರು ತಮ್ಮ ಮೆಹೆಂದಿ ಕಲೆಯನ್ನು ಪ್ರದರ್ಶಿಸಲು. ಒಂದು ಮೇಜು ಮತ್ತು ಒಂದು ಕುರ್ಚಿಯೊಂದಿಗೆ ಸ್ಥಳವನ್ನು ನೀಡಲಾಗುವುದು; ಮಳಿಗೆಯ ರಚನೆಯನ್ನು (ಸ್ಟಾಲ್) ಒದಗಿಸುವುದಿಲ್ಲ. ಕಾಯ್ದಿರಿಸಲು ನಿಮ್ಮ ವಿವರ ತುಂಬಿ, ${fee} ಮಳಿಗೆ ಶುಲ್ಕ ಪಾವತಿಸಿ.`,
    },
    groups: {
      artist: { en: 'Your stall', kn: 'ನಿಮ್ಮ ಮಳಿಗೆ' },
      contact: { en: 'How to reach you', kn: 'ಸಂಪರ್ಕ ವಿವರ' },
      contactHint: { en: 'The organisers use these to send you the details of your stall.', kn: 'ನಿಮ್ಮ ಮಳಿಗೆಯ ವಿವರ ತಿಳಿಸಲು ಆಯೋಜಕರು ಇವುಗಳನ್ನು ಬಳಸುತ್ತಾರೆ.' },
    },
    nameHint: { en: 'The person in charge of the stall.', kn: 'ಮಳಿಗೆಯ ಜವಾಬ್ದಾರಿ ವಹಿಸುವವರ ಹೆಸರು.' },
    // What this form asks that a competition's does not, and the date of birth it leaves out.
    ask: {
      dob: false,
      business: {
        label: { en: 'Stall or business name', kn: 'ಮಳಿಗೆ ಅಥವಾ ವ್ಯವಹಾರದ ಹೆಸರು' },
        hint: { en: 'If you have no business name, write your own name.', kn: 'ವ್ಯವಹಾರದ ಹೆಸರು ಇಲ್ಲದಿದ್ದರೆ ನಿಮ್ಮ ಹೆಸರನ್ನೇ ಬರೆಯಿರಿ.' },
      },
      offer: {
        label: { en: 'What will your stall offer?', kn: 'ನಿಮ್ಮ ಮಳಿಗೆಯಲ್ಲಿ ಏನು ಇರುತ್ತದೆ?' },
        hint: { en: 'For example: mehendi designs, mehendi cones.', kn: 'ಉದಾಹರಣೆಗೆ: ಮೆಹೆಂದಿ ವಿನ್ಯಾಸಗಳು, ಮೆಹೆಂದಿ ಕೋನ್‌ಗಳು.' },
      },
    },
    feeNote: {
      en: 'For all three days: a space with one table and one chair (no stall structure), and breakfast, lunch and evening tea. Paid through Razorpay by UPI, card or net banking. Your stall is booked once the fee is paid.',
      kn: 'ಮೂರೂ ದಿನಗಳಿಗೆ: ಒಂದು ಮೇಜು ಮತ್ತು ಒಂದು ಕುರ್ಚಿಯೊಂದಿಗೆ ಸ್ಥಳ (ಮಳಿಗೆಯ ರಚನೆ ಇಲ್ಲ), ಹಾಗೂ ಉಪಾಹಾರ, ಮಧ್ಯಾಹ್ನದ ಊಟ ಮತ್ತು ಸಂಜೆಯ ಚಹಾ. ರೇಜರ್‌ಪೇ ಮೂಲಕ UPI, ಕಾರ್ಡ್ ಅಥವಾ ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್‌ನಲ್ಲಿ ಪಾವತಿ. ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರ ನಿಮ್ಮ ಮಳಿಗೆಯನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗುತ್ತದೆ.',
    },
    agree: {
      en: 'I am booking a mehendi stall at Kala Parba 2027 and accept the rules the organisers set for stalls.',
      kn: 'ನಾನು ಕಲಾಪರ್ಬ 2027ರಲ್ಲಿ ಮೆಹೆಂದಿ ಮಳಿಗೆ ಕಾಯ್ದಿರಿಸುತ್ತಿದ್ದೇನೆ ಮತ್ತು ಮಳಿಗೆಗಳಿಗೆ ಆಯೋಜಕರು ನಿಗದಿಪಡಿಸುವ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೇನೆ.',
    },
    submit: { en: (fee) => `Book and pay ${fee}`, kn: (fee) => `ಕಾಯ್ದಿರಿಸಿ, ${fee} ಪಾವತಿಸಿ` },
    sending: { en: 'Sending your booking…', kn: 'ನೋಂದಣಿ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…' },
    closedError: { en: 'Stall booking has closed.', kn: 'ಮಳಿಗೆ ನೋಂದಣಿ ಮುಕ್ತಾಯವಾಗಿದೆ.' },
    duplicate: {
      en: 'This mobile number already has a paid stall booking. Use “Check your status” to see it.',
      kn: 'ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯಿಂದ ಈಗಾಗಲೇ ಶುಲ್ಕ ಪಾವತಿಸಿದ ಮಳಿಗೆ ನೋಂದಣಿ ಇದೆ. ಅದನ್ನು ನೋಡಲು “ಸ್ಥಿತಿ ನೋಡಿ” ಬಳಸಿ.',
    },
  },

  pay: {
    heading: { en: 'Pay the fee to book your stall', kn: 'ಮಳಿಗೆ ಕಾಯ್ದಿರಿಸಲು ಶುಲ್ಕ ಪಾವತಿಸಿ' },
    pending: {
      en: 'Your stall is not booked yet. It is booked only when the fee is paid.',
      kn: 'ನಿಮ್ಮ ಮಳಿಗೆಯನ್ನು ಇನ್ನೂ ಕಾಯ್ದಿರಿಸಿಲ್ಲ. ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರವೇ ಅದನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗುತ್ತದೆ.',
    },
    description: { en: 'Stall fee for three days', kn: 'ಮೂರು ದಿನಗಳ ಮಳಿಗೆ ಶುಲ್ಕ' },
    // Shown when the form is opened again on a device that has a booking waiting for its fee.
    resumed: {
      en: (name) => `A stall booking for ${name} was filled in on this device, and its fee has not been paid yet.`,
      kn: (name) => `ಈ ಸಾಧನದಲ್ಲಿ ${name} ಅವರ ಹೆಸರಿನಲ್ಲಿ ಮಳಿಗೆ ನೋಂದಣಿ ತುಂಬಲಾಗಿದೆ; ಅದರ ಶುಲ್ಕ ಇನ್ನೂ ಪಾವತಿಯಾಗಿಲ್ಲ.`,
    },
    freshHeading: { en: 'Want to fill in a new booking instead?', kn: 'ಬದಲಿಗೆ ಹೊಸ ನೋಂದಣಿ ತುಂಬಬೇಕೆ?' },
    freshBody: {
      en: 'For another stall, or to start again from the beginning. The unpaid booking above will not be counted.',
      kn: 'ಬೇರೆ ಮಳಿಗೆಗಾಗಿ, ಅಥವಾ ಮೊದಲಿನಿಂದ ಆರಂಭಿಸಲು. ಮೇಲಿನ ಶುಲ್ಕ ಪಾವತಿಯಾಗದ ನೋಂದಣಿಯನ್ನು ಪರಿಗಣಿಸಲಾಗುವುದಿಲ್ಲ.',
    },
    fresh: { en: 'Fill in a new booking', kn: 'ಹೊಸ ನೋಂದಣಿ ತುಂಬಿ' },
  },

  done: {
    stamp: { en: 'Booked', kn: 'ನೋಂದಣಿ' },
    heading: { en: 'Your stall is booked', kn: 'ನಿಮ್ಮ ಮಳಿಗೆಯನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ' },
    reference: { en: 'Your booking number', kn: 'ನಿಮ್ಮ ನೋಂದಣಿ ಸಂಖ್ಯೆ' },
    keep: {
      en: 'Write this down or take a screenshot, and bring it with you to Kadri Park. With your mobile number it also shows your booking under “Check your status”.',
      kn: 'ಇದನ್ನು ಬರೆದಿಟ್ಟುಕೊಳ್ಳಿ ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ತೆಗೆದುಕೊಳ್ಳಿ; ಕದ್ರಿ ಪಾರ್ಕ್‌ಗೆ ಬರುವಾಗ ತನ್ನಿ. ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ “ಸ್ಥಿತಿ ನೋಡಿ” ಅಡಿಯಲ್ಲಿ ನಿಮ್ಮ ನೋಂದಣಿಯನ್ನೂ ಇದು ತೋರಿಸುತ್ತದೆ.',
    },
    steps: [
      {
        en: 'The organisers will contact you with the details of your space: where it is, and when to set up.',
        kn: 'ನಿಮ್ಮ ಸ್ಥಳದ ವಿವರಗಳೊಂದಿಗೆ ಆಯೋಜಕರು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತಾರೆ: ಅದು ಎಲ್ಲಿದೆ ಮತ್ತು ಯಾವಾಗ ಸಿದ್ಧಪಡಿಸಬೇಕು.',
      },
      {
        en: 'Come to Kadri Park, Mangaluru, with your booking number. You will be given a space with one table and one chair; a stall structure is not provided.',
        kn: 'ನಿಮ್ಮ ನೋಂದಣಿ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ಗೆ ಬನ್ನಿ. ಒಂದು ಮೇಜು ಮತ್ತು ಒಂದು ಕುರ್ಚಿಯೊಂದಿಗೆ ಸ್ಥಳವನ್ನು ನೀಡಲಾಗುವುದು; ಮಳಿಗೆಯ ರಚನೆಯನ್ನು (ಸ್ಟಾಲ್) ಒದಗಿಸುವುದಿಲ್ಲ.',
      },
    ],
  },

  // Under "Check your status": there is no jury selection to report, only that the stall is booked.
  status: {
    label: { en: 'Stall', kn: 'ಮಳಿಗೆ' },
    registered: { en: 'Stall booked for all three days', kn: 'ಮೂರೂ ದಿನಗಳಿಗೆ ಮಳಿಗೆಯನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ' },
  },
}
