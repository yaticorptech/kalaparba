// Wording for the Rangoli competition: its section on the page, its registration
// form and the receipt. Each entry is { en, kn }. Registration is free, so there is
// no payment step; what is the same as the Mehendi competition's wording is taken
// from there. The last date is the art competition's (`apply.deadline` in src/data/content.js).
import { mehendi, venueContactHint, venueNote, venuePrizes, venueSteps } from './mehendi'

// The one rule the organisers want every artist to know before they register: no rangoli of
// gods. It is put as a request, politely, everywhere it appears.
const rule = {
  label: { en: 'A kind request', kn: 'ವಿನಮ್ರ ವಿನಂತಿ' },
  text: {
    en: 'We kindly request you not to draw rangoli of gods or goddesses. You are welcome to choose any other design.',
    kn: 'ದೇವರ ಅಥವಾ ದೇವತೆಗಳ ರಂಗೋಲಿಯನ್ನು ಬಿಡಿಸದಿರಲು ವಿನಂತಿ. ಬೇರೆ ಯಾವುದೇ ವಿನ್ಯಾಸವನ್ನು ನೀವು ಸಂತೋಷದಿಂದ ಆಯ್ದುಕೊಳ್ಳಬಹುದು.',
  },
}

export const rangoli = {
  eyebrow: { en: 'Calling all rangoli artists', kn: 'ರಂಗೋಲಿ ಕಲಾವಿದರಿಗೆ ಆಹ್ವಾನ' },
  title: { en: 'Rangoli Competition', kn: 'ರಂಗೋಲಿ ಸ್ಪರ್ಧೆ' },
  accent: { en: 'Rangoli', kn: 'ರಂಗೋಲಿ' },
  lead: {
    en: 'Fill the ground with colour and pattern at the three-day Kala Parba at Kadri Park, Mangaluru. Registration is free and open to all, with cash prizes of ₹3,000, ₹2,000 and ₹1,000.',
    kn: 'ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ನಡೆಯುವ ಮೂರು ದಿನಗಳ ಕಲಾಪರ್ಬದಲ್ಲಿ ಬಣ್ಣ ಮತ್ತು ವಿನ್ಯಾಸಗಳಿಂದ ನೆಲವನ್ನು ಅಲಂಕರಿಸಿ. ನೋಂದಣಿ ಉಚಿತ, ಎಲ್ಲರಿಗೂ ಮುಕ್ತ; ₹3,000, ₹2,000 ಮತ್ತು ₹1,000 ನಗದು ಬಹುಮಾನಗಳಿವೆ.',
  },
  rule,

  // The card beside the heading.
  name: { en: 'Rangoli competition', kn: 'ರಂಗೋಲಿ ಸ್ಪರ್ಧೆ' },
  who: mehendi.who,
  feeLabel: { en: 'Registration', kn: 'ನೋಂದಣಿ' },
  free: { en: 'Free', kn: 'ಉಚಿತ' },
  facts: [
    { key: 'where', en: { label: 'Where', value: 'Kadri Park, Mangaluru' }, kn: { label: 'ಸ್ಥಳ', value: 'ಕದ್ರಿ ಪಾರ್ಕ್, ಮಂಗಳೂರು' } },
    { key: 'when', en: { label: 'When', value: 'During Kala Parba, 8 to 10 January 2027' }, kn: { label: 'ಯಾವಾಗ', value: 'ಕಲಾಪರ್ಬದ ವೇಳೆ, 2027ರ ಜನವರಿ 8ರಿಂದ 10' } },
    venuePrizes.fact,
    { key: 'register', en: { label: 'How to register', value: 'Online, on this website' }, kn: { label: 'ನೋಂದಣಿ ಹೇಗೆ', value: 'ಆನ್‌ಲೈನ್, ಈ ಜಾಲತಾಣದಲ್ಲಿ' } },
    { key: 'design', en: { label: 'Design', value: 'Any design you like. Kindly avoid gods and goddesses.' }, kn: { label: 'ವಿನ್ಯಾಸ', value: 'ನಿಮ್ಮ ಇಷ್ಟದ ವಿನ್ಯಾಸ. ದೇವರ ರಂಗೋಲಿ ಬಿಡಿಸದಿರಲು ವಿನಂತಿ.' } },
  ],
  // The prizes are given above; the organisers have not yet given the day, the time or the rest of the guidelines.
  note: venueNote,
  deadlineLabel: mehendi.deadlineLabel,
  closed: mehendi.closed,

  form: {
    title: { en: 'Rangoli competition registration', kn: 'ರಂಗೋಲಿ ಸ್ಪರ್ಧೆ ನೋಂದಣಿ' },
    about: {
      en: () => 'Rangoli Competition at Kadri Park, Mangaluru, during Kala Parba, 8 to 10 January 2027. Registration is free: fill in your details to take part.',
      kn: () => 'ಕಲಾಪರ್ಬದ ವೇಳೆ (2027ರ ಜನವರಿ 8ರಿಂದ 10) ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ರಂಗೋಲಿ ಸ್ಪರ್ಧೆ. ನೋಂದಣಿ ಉಚಿತ: ಭಾಗವಹಿಸಲು ನಿಮ್ಮ ವಿವರ ತುಂಬಿ.',
    },
    groups: { ...mehendi.form.groups, contactHint: venueContactHint },
    nameHint: mehendi.form.nameHint,
    agree: {
      en: 'I am registering for the Rangoli Competition at Kala Parba 2027 and accept the rules of the competition. As requested, I will choose a design other than gods or goddesses. If the artist is under 18, a parent or guardian agrees to this registration.',
      kn: 'ನಾನು ಕಲಾಪರ್ಬ 2027ರ ರಂಗೋಲಿ ಸ್ಪರ್ಧೆಗೆ ನೋಂದಾಯಿಸುತ್ತಿದ್ದೇನೆ ಮತ್ತು ಸ್ಪರ್ಧೆಯ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೇನೆ. ವಿನಂತಿಯಂತೆ, ದೇವರ ಅಥವಾ ದೇವತೆಗಳ ಹೊರತಾದ ವಿನ್ಯಾಸವನ್ನು ಆಯ್ದುಕೊಳ್ಳುತ್ತೇನೆ. ಕಲಾವಿದರು 18 ವರ್ಷದೊಳಗಿನವರಾಗಿದ್ದರೆ, ಈ ನೋಂದಣಿಗೆ ಪೋಷಕರ ಒಪ್ಪಿಗೆ ಇದೆ.',
    },
    submit: { en: () => 'Register for free', kn: () => 'ಉಚಿತವಾಗಿ ನೋಂದಾಯಿಸಿ' },
    sending: mehendi.form.sending,
    closedError: mehendi.form.closedError,
    duplicate: {
      en: 'This mobile number is already registered for the Rangoli competition. Use “Check your status” to see it.',
      kn: 'ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯಿಂದ ರಂಗೋಲಿ ಸ್ಪರ್ಧೆಗೆ ಈಗಾಗಲೇ ನೋಂದಣಿಯಾಗಿದೆ. ಅದನ್ನು ನೋಡಲು “ಸ್ಥಿತಿ ನೋಡಿ” ಬಳಸಿ.',
    },
  },

  done: {
    ...mehendi.done,
    // In place of the line that says how much was paid.
    free: { en: 'Free registration: there is nothing to pay.', kn: 'ಉಚಿತ ನೋಂದಣಿ: ಯಾವುದೇ ಶುಲ್ಕ ಪಾವತಿಸಬೇಕಿಲ್ಲ.' },
    steps: [rule.text, ...venueSteps, venuePrizes.step],
  },

  // Under "Check your status": only that the artist is in, and that nothing was charged.
  status: {
    label: mehendi.status.label,
    registered: { en: 'Registered for the Rangoli competition', kn: 'ರಂಗೋಲಿ ಸ್ಪರ್ಧೆಗೆ ನೋಂದಣಿಯಾಗಿದೆ' },
    free: { en: 'Free registration', kn: 'ಉಚಿತ ನೋಂದಣಿ' },
  },
}
