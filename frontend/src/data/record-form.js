// Wording for the free registration for the Golden Book of World Records
// event (Day 2): for a student, a school or institution, or an art teacher.
// English and Kannada side by side.
import { site } from './site'

const last = { en: '28 December 2026', kn: '28 ಡಿಸೆಂಬರ್ 2026' }

export const recordForm = {
  // The block in the record section of the page.
  eyebrow: { en: 'Free registration', kn: 'ಉಚಿತ ನೋಂದಣಿ' },
  heading: { en: 'Be part of the record', kn: 'ದಾಖಲೆಯ ಭಾಗವಾಗಿ' },
  lead: {
    en: `Students of classes 5 to 12 can take part. Register on your own, through your school or institution, or through your art teacher. There is no fee. Last date: ${last.en}.`,
    kn: `5ರಿಂದ 12ನೇ ತರಗತಿಯ ವಿದ್ಯಾರ್ಥಿಗಳು ಭಾಗವಹಿಸಬಹುದು. ಸ್ವತಃ, ನಿಮ್ಮ ಶಾಲೆ ಅಥವಾ ಸಂಸ್ಥೆಯ ಮೂಲಕ, ಅಥವಾ ಚಿತ್ರಕಲಾ ಶಿಕ್ಷಕರ ಮೂಲಕ ನೋಂದಾಯಿಸಿ. ಯಾವುದೇ ಶುಲ್ಕವಿಲ್ಲ. ಕೊನೆಯ ದಿನ: ${last.kn}.`,
  },
  register: { en: 'Register', kn: 'ನೋಂದಾಯಿಸಿ' },
  free: { en: 'Free', kn: 'ಉಚಿತ' },
  closedNote: { en: 'Registration for the record event has closed.', kn: 'ವಿಶ್ವ ದಾಖಲೆ ಕಾರ್ಯಕ್ರಮದ ನೋಂದಣಿ ಮುಕ್ತಾಯವಾಗಿದೆ.' },
  callNote: {
    en: `Online registration is not available just now. Call ${site.phoneDisplay} to register.`,
    kn: `ಆನ್‌ಲೈನ್ ನೋಂದಣಿ ಸದ್ಯ ಲಭ್ಯವಿಲ್ಲ. ನೋಂದಾಯಿಸಲು ${site.phoneDisplay} ಗೆ ಕರೆ ಮಾಡಿ.`,
  },

  receive: { en: 'You receive', kn: 'ನೀಡಲಾಗುವ ಗೌರವ' },
  // What to bring on the day: shown under the cards, in the form and after registering.
  bringLabel: { en: 'What to bring', kn: 'ಏನು ತರಬೇಕು' },
  bring: {
    en: 'Students should bring their own colours and brushes if they have them. Those who do not have them will be given colours and brushes at the venue.',
    kn: 'ವಿದ್ಯಾರ್ಥಿಗಳು ತಮ್ಮಲ್ಲಿ ಬಣ್ಣ ಮತ್ತು ಕುಂಚ (ಬ್ರಷ್) ಇದ್ದರೆ ತರಬೇಕು. ಇಲ್ಲದವರಿಗೆ ಸ್ಥಳದಲ್ಲೇ ಬಣ್ಣ ಮತ್ತು ಕುಂಚ ಒದಗಿಸಲಾಗುವುದು.',
  },

  // The three ways in. `blurb` shows on the card; `award` is the certificate or honour each one
  // receives, and `awardNote` explains it (both from the organisers' own table).
  kinds: {
    student: {
      label: { en: 'For Students', kn: 'ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ' },
      blurb: { en: 'One student of class 5 to 12. A parent or guardian fills in the form.', kn: '5ರಿಂದ 12ನೇ ತರಗತಿಯ ಒಬ್ಬ ವಿದ್ಯಾರ್ಥಿ. ಪೋಷಕರು ಅಥವಾ ಪಾಲಕರು ನಮೂನೆ ತುಂಬಬೇಕು.' },
      short: { en: 'Student', kn: 'ವಿದ್ಯಾರ್ಥಿ' },
      award: {
        en: 'Golden Book of World Records Official Participant Certificate, with a medal / badge',
        kn: 'Golden Book of World Records Official Participant Certificate ಹಾಗೂ ಮೆಡಲ್ / ಬ್ಯಾಡ್ಜ್',
      },
      awardNote: {
        en: 'Every child who takes part in the world record receives an official, global-level world record certificate and a participation medal / badge.',
        kn: 'ವಿಶ್ವದಾಖಲೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿದ ಪ್ರತಿಯೊಬ್ಬ ಮಗುವಿಗೂ ಗ್ಲೋಬಲ್ ಮಟ್ಟದ ಅಧಿಕೃತ ವರ್ಲ್ಡ್ ರೆಕಾರ್ಡ್ ಪ್ರಮಾಣಪತ್ರ ಹಾಗೂ ಭಾಗವಹಿಸುವಿಕೆ ಮೆಡಲ್ / ಬ್ಯಾಡ್ಜ್ ನೀಡಲಾಗುವುದು.',
      },
    },
    institution: {
      label: { en: 'For School / Institution', kn: 'ಶಾಲಾ ಸಂಸ್ಥೆಗೆ' },
      blurb: { en: 'Register all the students you are bringing with one form.', kn: 'ನೀವು ಕರೆತರುವ ಎಲ್ಲ ವಿದ್ಯಾರ್ಥಿಗಳನ್ನು ಒಂದೇ ನಮೂನೆಯಲ್ಲಿ ನೋಂದಾಯಿಸಿ.' },
      short: { en: 'School / Institution', kn: 'ಶಾಲೆ / ಸಂಸ್ಥೆ' },
      award: {
        en: 'Institutional Excellence in Art Promotion Certificate, with a memento',
        kn: 'Institutional Excellence in Art Promotion Certificate ಹಾಗೂ ಸ್ಮರಣಿಕೆ (Memento)',
      },
      awardNote: {
        en: 'Every school that supports art and sends its children to the world record receives an official world record certificate in the institution’s name and a special memento.',
        kn: 'ಕಲೆಯನ್ನು ಬೆಂಬಲಿಸಿ ವಿಶ್ವದಾಖಲೆಗೆ ಮಕ್ಕಳನ್ನು ಕಳುಹಿಸಿಕೊಟ್ಟ ಪ್ರತಿಯೊಂದು ಶಾಲೆಗೆ ಸಂಸ್ಥೆಯ ಹೆಸರಿನಲ್ಲಿ ಅಧಿಕೃತ ವರ್ಲ್ಡ್ ರೆಕಾರ್ಡ್ ಸರ್ಟಿಫಿಕೇಟ್ ಮತ್ತು ವಿಶೇಷ ಸ್ಮರಣಿಕೆ ನೀಡಲಾಗುವುದು.',
      },
    },
    teacher: {
      label: { en: 'For Art Teachers', kn: 'ಕಲಾ ಶಿಕ್ಷಕರಿಗೆ' },
      blurb: { en: 'Register the students of your art class or school.', kn: 'ನಿಮ್ಮ ಚಿತ್ರಕಲಾ ತರಗತಿ ಅಥವಾ ಶಾಲೆಯ ವಿದ್ಯಾರ್ಥಿಗಳನ್ನು ನೋಂದಾಯಿಸಿ.' },
      short: { en: 'Art Teacher', kn: 'ಕಲಾ ಶಿಕ್ಷಕರು' },
      award: {
        en: 'World Record Mentor & Guide Certificate of Honor',
        kn: 'World Record Mentor & Guide Certificate of Honor',
      },
      awardNote: {
        en: 'Art teachers who guide the children, stay with them and encourage them receive the official “Mentor & Guide” certificate of honour.',
        kn: 'ಮಕ್ಕಳಿಗೆ ಮಾರ್ಗದರ್ಶನ ನೀಡಿ, ಅವರ ಜೊತೆಯಿದ್ದು ಪ್ರೋತ್ಸಾಹಿಸಿದ ಕಲಾ ಶಿಕ್ಷಕರಿಗೆ ‘ಮೆಂಟರ್ & ಗೈಡ್’ ಅಧಿಕೃತ ಗೌರವ ಪ್ರಮಾಣಪತ್ರ ನೀಡಲಾಗುವುದು.',
      },
    },
  },

  // The window.
  title: { en: 'Record event registration', kn: 'ವಿಶ್ವ ದಾಖಲೆ ಕಾರ್ಯಕ್ರಮ ನೋಂದಣಿ' },
  about: {
    en: 'Golden Book of World Records attempt: the longest canvas artwork on the theme “Nature and Culture”. Saturday, 9 January 2027, 2:00 to 5:00 PM, Kadri Park, Mangaluru. Registration is free.',
    kn: 'ಗೋಲ್ಡನ್ ಬುಕ್ ಆಫ್ ವರ್ಲ್ಡ್ ರೆಕಾರ್ಡ್ಸ್ ಪ್ರಯತ್ನ: “ಪ್ರಕೃತಿ ಮತ್ತು ಸಂಸ್ಕೃತಿ” ವಿಷಯದ ಮೇಲೆ ಅತಿ ಉದ್ದದ ಕ್ಯಾನ್ವಾಸ್ ಕಲಾಕೃತಿ. ಶನಿವಾರ, 9 ಜನವರಿ 2027, ಮಧ್ಯಾಹ್ನ 2:00ರಿಂದ ಸಂಜೆ 5:00, ಕದ್ರಿ ಪಾರ್ಕ್, ಮಂಗಳೂರು. ನೋಂದಣಿ ಉಚಿತ.',
  },
  who: { en: 'Who is registering?', kn: 'ಯಾರು ನೋಂದಾಯಿಸುತ್ತಿದ್ದೀರಿ?' },
  groups: {
    student: { en: 'The student', kn: 'ವಿದ್ಯಾರ್ಥಿ' },
    institution: { en: 'The school or institution', kn: 'ಶಾಲೆ ಅಥವಾ ಸಂಸ್ಥೆ' },
    teacher: { en: 'The teacher', kn: 'ಶಿಕ್ಷಕರು' },
    contact: { en: 'How to reach you', kn: 'ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುವುದು ಹೇಗೆ' },
  },
  fields: {
    studentName: { en: 'Student’s full name', kn: 'ವಿದ್ಯಾರ್ಥಿಯ ಪೂರ್ಣ ಹೆಸರು' },
    class: { en: 'Class', kn: 'ತರಗತಿ' },
    chooseClass: { en: 'Choose a class', kn: 'ತರಗತಿ ಆಯ್ಕೆ ಮಾಡಿ' },
    classN: { en: (n) => `Class ${n}`, kn: (n) => `${n}ನೇ ತರಗತಿ` },
    studentSchool: { en: 'School', kn: 'ಶಾಲೆ' },
    guardian: { en: 'Parent’s or guardian’s name', kn: 'ಪೋಷಕರ ಅಥವಾ ಪಾಲಕರ ಹೆಸರು' },
    institutionName: { en: 'Name of the school or institution', kn: 'ಶಾಲೆ ಅಥವಾ ಸಂಸ್ಥೆಯ ಹೆಸರು' },
    address: { en: 'Address', kn: 'ವಿಳಾಸ' },
    inCharge: { en: 'Teacher in charge', kn: 'ಉಸ್ತುವಾರಿ ಶಿಕ್ಷಕರ ಹೆಸರು' },
    teacherName: { en: 'Your full name', kn: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು' },
    teaches: { en: 'School or art class where you teach', kn: 'ನೀವು ಕಲಿಸುವ ಶಾಲೆ ಅಥವಾ ಚಿತ್ರಕಲಾ ತರಗತಿ' },
    students: { en: 'Number of students', kn: 'ವಿದ್ಯಾರ್ಥಿಗಳ ಸಂಖ್ಯೆ' },
    studentsHint: {
      en: 'Students of classes 5 to 12 who will take part. Your best estimate is fine; the organisers will confirm with you.',
      kn: 'ಭಾಗವಹಿಸುವ 5ರಿಂದ 12ನೇ ತರಗತಿಯ ವಿದ್ಯಾರ್ಥಿಗಳು. ಅಂದಾಜು ಸಂಖ್ಯೆ ಸಾಕು; ಸಂಘಟಕರು ನಿಮ್ಮೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳುತ್ತಾರೆ.',
    },
    // Who brings their own colours and brushes, so the organisers know how many sets to keep ready:
    // a student answers yes or no, a school or teacher says how many of their students do.
    own: { en: 'Will the student bring their own colours and brushes?', kn: 'ವಿದ್ಯಾರ್ಥಿ ತಮ್ಮದೇ ಬಣ್ಣ ಮತ್ತು ಕುಂಚ (ಬ್ರಷ್) ತರುತ್ತಾರೆಯೇ?' },
    ownYes: { en: 'Yes', kn: 'ಹೌದು' },
    ownNo: { en: 'No', kn: 'ಇಲ್ಲ' },
    ownCount: { en: 'How many of them will bring their own colours and brushes?', kn: 'ಅವರಲ್ಲಿ ಎಷ್ಟು ಮಂದಿ ತಮ್ಮದೇ ಬಣ್ಣ ಮತ್ತು ಕುಂಚ (ಬ್ರಷ್) ತರುತ್ತಾರೆ?' },
    ownCountHint: {
      en: 'Your best estimate is fine; enter 0 if none. The others will be given colours and brushes at the venue.',
      kn: 'ಅಂದಾಜು ಸಂಖ್ಯೆ ಸಾಕು; ಯಾರೂ ತರದಿದ್ದರೆ 0 ನಮೂದಿಸಿ. ಉಳಿದವರಿಗೆ ಸ್ಥಳದಲ್ಲೇ ಬಣ್ಣ ಮತ್ತು ಕುಂಚ ಒದಗಿಸಲಾಗುವುದು.',
    },
    phone: { en: 'Mobile number', kn: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' },
    phoneHint: {
      en: 'The organisers will call or message this number with the reporting time.',
      kn: 'ಹಾಜರಾಗಬೇಕಾದ ಸಮಯವನ್ನು ಸಂಘಟಕರು ಈ ಸಂಖ್ಯೆಗೆ ಕರೆ ಅಥವಾ ಸಂದೇಶದ ಮೂಲಕ ತಿಳಿಸುತ್ತಾರೆ.',
    },
    email: { en: 'Email', kn: 'ಇಮೇಲ್' },
    city: { en: 'City or town', kn: 'ನಗರ ಅಥವಾ ಊರು' },
  },
  agree: {
    student: {
      en: 'I am this student’s parent or guardian and I agree to them taking part.',
      kn: 'ನಾನು ಈ ವಿದ್ಯಾರ್ಥಿಯ ಪೋಷಕ ಅಥವಾ ಪಾಲಕ; ಅವರು ಭಾಗವಹಿಸಲು ನನ್ನ ಒಪ್ಪಿಗೆ ಇದೆ.',
    },
    group: {
      en: 'I am authorised to register these students, and their parents or guardians agree to them taking part.',
      kn: 'ಈ ವಿದ್ಯಾರ್ಥಿಗಳನ್ನು ನೋಂದಾಯಿಸಲು ನನಗೆ ಅಧಿಕಾರವಿದೆ; ಅವರು ಭಾಗವಹಿಸಲು ಅವರ ಪೋಷಕರು ಅಥವಾ ಪಾಲಕರ ಒಪ್ಪಿಗೆ ಇದೆ.',
    },
    privacy: { en: 'How we use these details:', kn: 'ಈ ವಿವರಗಳನ್ನು ಹೇಗೆ ಬಳಸುತ್ತೇವೆ:' },
  },
  submit: { en: 'Register', kn: 'ನೋಂದಾಯಿಸಿ' },
  sending: { en: 'Registering…', kn: 'ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ…' },
  fix: { en: 'Some details are missing. Please check the boxes marked in red.', kn: 'ಕೆಲವು ವಿವರಗಳು ಬಿಟ್ಟುಹೋಗಿವೆ. ಕೆಂಪು ಬಣ್ಣದಲ್ಲಿ ಗುರುತಿಸಿದ ಜಾಗಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.' },
  problems: {
    closed: { en: 'Registration for the record event has closed.', kn: 'ವಿಶ್ವ ದಾಖಲೆ ಕಾರ್ಯಕ್ರಮದ ನೋಂದಣಿ ಮುಕ್ತಾಯವಾಗಿದೆ.' },
    rate_limited: {
      en: `Too many registrations from this connection in the last hour. Please try again later, or call ${site.phoneDisplay}.`,
      kn: `ಕಳೆದ ಒಂದು ಗಂಟೆಯಲ್ಲಿ ಈ ಸಂಪರ್ಕದಿಂದ ಹೆಚ್ಚು ನೋಂದಣಿಗಳಾಗಿವೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ, ಅಥವಾ ${site.phoneDisplay} ಗೆ ಕರೆ ಮಾಡಿ.`,
    },
    other: {
      en: 'We could not register you just now. Check your internet connection and try again.',
      kn: 'ಸದ್ಯ ನೋಂದಾಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ನಿಮ್ಮ ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    },
  },

  done: {
    stamp: { en: 'Registered', kn: 'ನೋಂದಣಿ ಆಗಿದೆ' },
    heading: { en: 'You are registered', kn: 'ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ' },
    thanks: { en: (name) => `Thank you, ${name}.`, kn: (name) => `ಧನ್ಯವಾದಗಳು, ${name}.` },
    already: {
      en: 'You had already registered. This is the number you were given then.',
      kn: 'ನೀವು ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿದ್ದೀರಿ. ಆಗ ನೀಡಿದ ಸಂಖ್ಯೆ ಇದೇ.',
    },
    number: { en: 'Registration number', kn: 'ನೋಂದಣಿ ಸಂಖ್ಯೆ' },
    copy: { en: 'Copy', kn: 'ನಕಲಿಸಿ' },
    copied: { en: 'Copied', kn: 'ನಕಲಾಗಿದೆ' },
    keep: {
      en: 'Write this number down or take a screenshot. Quote it when you speak to the organisers.',
      kn: 'ಈ ಸಂಖ್ಯೆಯನ್ನು ಬರೆದಿಟ್ಟುಕೊಳ್ಳಿ ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ತೆಗೆದುಕೊಳ್ಳಿ. ಸಂಘಟಕರೊಂದಿಗೆ ಮಾತನಾಡುವಾಗ ಇದನ್ನು ತಿಳಿಸಿ.',
    },
    students: { en: (n) => `${n.toLocaleString('en-IN')} students registered`, kn: (n) => `${n.toLocaleString('en-IN')} ವಿದ್ಯಾರ್ಥಿಗಳ ನೋಂದಣಿ` },
    next: { en: 'What happens next', kn: 'ಮುಂದೇನು' },
    steps: [
      {
        en: 'The organisers will call or message your mobile number with the reporting time and other details.',
        kn: 'ಹಾಜರಾಗಬೇಕಾದ ಸಮಯ ಮತ್ತು ಇತರ ವಿವರಗಳನ್ನು ಸಂಘಟಕರು ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಅಥವಾ ಸಂದೇಶದ ಮೂಲಕ ತಿಳಿಸುತ್ತಾರೆ.',
      },
      {
        en: 'The event is on Saturday, 9 January 2027, from 2:00 to 5:00 PM, at Kadri Park, Mangaluru.',
        kn: 'ಕಾರ್ಯಕ್ರಮ ಶನಿವಾರ, 9 ಜನವರಿ 2027ರಂದು ಮಧ್ಯಾಹ್ನ 2:00ರಿಂದ ಸಂಜೆ 5:00ರವರೆಗೆ ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ನಡೆಯಲಿದೆ.',
      },
      {
        en: 'Bring your own colours and brushes if you have them. If you do not, they will be given to you at the venue.',
        kn: 'ನಿಮ್ಮಲ್ಲಿ ಬಣ್ಣ ಮತ್ತು ಕುಂಚ (ಬ್ರಷ್) ಇದ್ದರೆ ತನ್ನಿ. ಇಲ್ಲದಿದ್ದರೆ ಸ್ಥಳದಲ್ಲೇ ಒದಗಿಸಲಾಗುವುದು.',
      },
    ],
    another: { en: 'Register another', kn: 'ಇನ್ನೊಂದು ನೋಂದಣಿ' },
    finish: { en: 'Done', kn: 'ಮುಗಿಯಿತು' },
  },
}
