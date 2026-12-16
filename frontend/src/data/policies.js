// The policy pages a payment provider checks before it lets a site take money:
// terms, privacy, refunds, delivery and contact. English and Kannada.
// Fees, dates and contact details come from site.js, so they cannot drift.
//
// These are plain-language policies written from how this site actually works.
// They are not legal advice: have the organisers read every page before it goes live.
import { site } from './site'

const rupees = (amount) => `₹${amount.toLocaleString('en-IN')}`
const SENIOR = rupees(site.applicationFee)
const JUNIOR = rupees(site.juniorFee)
const MEHENDI = rupees(site.mehendiFee)
const STALL = rupees(site.stallFee)
const PHONE = site.phoneDisplay

export const UPDATED = { en: '8 December 2026', kn: '8 ಡಿಸೆಂಬರ್ 2026' }

export const policyCopy = {
  group: { en: 'Policies', kn: 'ನೀತಿಗಳು' },
  updated: { en: 'Last updated', kn: 'ಕೊನೆಯ ಪರಿಷ್ಕರಣೆ' },
  home: { en: 'Back to Kala Parba 2027', kn: 'ಕಲಾಪರ್ಬ 2027 ಮುಖಪುಟಕ್ಕೆ' },
  questions: { en: 'Questions about this page?', kn: 'ಈ ಪುಟದ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ?' },
  english: {
    en: '',
    kn: 'ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಆವೃತ್ತಿಗಳ ನಡುವೆ ವ್ಯತ್ಯಾಸ ಕಂಡುಬಂದರೆ ಇಂಗ್ಲಿಷ್ ಆವೃತ್ತಿಯೇ ಅನ್ವಯಿಸುತ್ತದೆ.',
  },
  // Shown in the application form, above the pay button.
  payNote: {
    en: 'The fee is not refundable. By paying you accept the',
    kn: 'ಶುಲ್ಕವನ್ನು ಮರುಪಾವತಿಸಲಾಗುವುದಿಲ್ಲ. ಪಾವತಿಸುವ ಮೂಲಕ ನೀವು ಇವುಗಳನ್ನು ಒಪ್ಪುತ್ತೀರಿ:',
  },
  and: { en: 'and', kn: 'ಮತ್ತು' },
  contact: {
    organiser: { en: 'Organiser', kn: 'ಆಯೋಜಕರು' },
    address: { en: 'Address', kn: 'ವಿಳಾಸ' },
    phone: { en: 'Phone', kn: 'ದೂರವಾಣಿ' },
    email: { en: 'Email', kn: 'ಇಮೇಲ್' },
    event: { en: 'The fair', kn: 'ಮೇಳ' },
  },
}

// The order of the pages in the footer and in the row of links on each page.
export const POLICY_ORDER = ['terms', 'privacy', 'refund', 'shipping', 'contact']

const p = (en, kn) => ({ en, kn })
const list = (...items) => ({ list: items })

export const policies = {
  terms: {
    file: '/terms.html',
    short: p('Terms', 'ನಿಯಮಗಳು'),
    title: p('Terms and conditions', 'ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು'),
    intro: p(
      'These terms apply to this website and to applications for the Kala Parba 2027 National Art Competition and Exhibition, organised by Sharadhi Prathishtana (R), Mangaluru (“the organisers”, “we”). By using the website or applying, you accept them.',
      'ಈ ನಿಯಮಗಳು ಈ ಜಾಲತಾಣಕ್ಕೆ ಮತ್ತು ಶರಧಿ ಪ್ರತಿಷ್ಠಾನ (ರಿ), ಮಂಗಳೂರು (“ಆಯೋಜಕರು”, “ನಾವು”) ಆಯೋಜಿಸುವ ಕಲಾಪರ್ಬ 2027 ರಾಷ್ಟ್ರೀಯ ಚಿತ್ರಕಲಾ ಸ್ಪರ್ಧೆ ಮತ್ತು ಪ್ರದರ್ಶನದ ಅರ್ಜಿಗಳಿಗೆ ಅನ್ವಯಿಸುತ್ತವೆ. ಜಾಲತಾಣವನ್ನು ಬಳಸುವ ಅಥವಾ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೂಲಕ ನೀವು ಇವುಗಳನ್ನು ಒಪ್ಪುತ್ತೀರಿ.',
    ),
    sections: [
      {
        h: p('The fair', 'ಮೇಳ'),
        body: [
          p(
            'Kala Parba 2027 is an art, sculpture, literature and cultural fair held on 8, 9 and 10 January 2027 at Kadri Park, Mangaluru. Entry to the fair is free. A fee is charged only for applying to the art competition.',
            'ಕಲಾಪರ್ಬ 2027 ಚಿತ್ರ, ಶಿಲ್ಪ, ಸಾಹಿತ್ಯ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಮೇಳವು 2027ರ ಜನವರಿ 8, 9 ಮತ್ತು 10ರಂದು ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ನಡೆಯುತ್ತದೆ. ಮೇಳಕ್ಕೆ ಪ್ರವೇಶ ಉಚಿತ. ಚಿತ್ರಕಲಾ ಸ್ಪರ್ಧೆಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಮಾತ್ರ ಶುಲ್ಕವಿದೆ.',
          ),
        ],
      },
      {
        h: p('Who can apply', 'ಯಾರು ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು'),
        body: [
          list(
            p('Artists in India who are 10 years old or older on the day they apply.', 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ದಿನ 10 ವರ್ಷ ತುಂಬಿರುವ ಭಾರತದ ಕಲಾವಿದರು.'),
            p(
              'Senior category: 18 and above. Junior category: 10 to 17. Your date of birth decides your category and your fee.',
              'ಹಿರಿಯರ ವಿಭಾಗ: 18 ವರ್ಷ ಮೇಲ್ಪಟ್ಟವರು. ಕಿರಿಯರ ವಿಭಾಗ: 10ರಿಂದ 17 ವರ್ಷ. ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕದ ಆಧಾರದಲ್ಲಿ ವಿಭಾಗ ಮತ್ತು ಶುಲ್ಕ ನಿರ್ಧಾರವಾಗುತ್ತದೆ.',
            ),
            p(
              'An applicant under 18 applies with the consent of a parent or guardian, who makes the payment.',
              '18 ವರ್ಷದೊಳಗಿನವರು ತಂದೆ, ತಾಯಿ ಅಥವಾ ಪೋಷಕರ ಒಪ್ಪಿಗೆಯೊಂದಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬೇಕು; ಪಾವತಿಯನ್ನು ಅವರೇ ಮಾಡಬೇಕು.',
            ),
            p('One paid application is accepted for each mobile number.', 'ಒಂದು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಶುಲ್ಕ ಪಾವತಿಸಿದ ಒಂದು ಅರ್ಜಿ ಮಾತ್ರ ಸ್ವೀಕರಿಸಲಾಗುತ್ತದೆ.'),
          ),
        ],
      },
      {
        h: p('What you send', 'ಏನು ಕಳುಹಿಸಬೇಕು'),
        body: [
          list(
            p(
              'Senior category: photographs of one to three recent artworks in watercolour, acrylic or oil. Artworks of any size are accepted.',
              'ಹಿರಿಯರ ವಿಭಾಗ: ಜಲವರ್ಣ, ಆಕ್ರಿಲಿಕ್ ಅಥವಾ ತೈಲವರ್ಣದ ಇತ್ತೀಚಿನ ಒಂದರಿಂದ ಮೂರು ಕಲಾಕೃತಿಗಳ ಛಾಯಾಚಿತ್ರಗಳು. ಯಾವುದೇ ಅಳತೆಯ ಕಲಾಕೃತಿಗಳನ್ನು ಸ್ವೀಕರಿಸಲಾಗುತ್ತದೆ.',
            ),
            p(
              'Junior category: a photograph of one finished painting on the topic “Vision India 2047”. Record a video of yourself making the painting and keep it: you must send it if the jury asks for it.',
              'ಕಿರಿಯರ ವಿಭಾಗ: ‘ವಿಷನ್ ಇಂಡಿಯಾ 2047’ ವಿಷಯದ ಮೇಲೆ ರಚಿಸಿದ ಒಂದು ಪೂರ್ಣಗೊಂಡ ಚಿತ್ರದ ಛಾಯಾಚಿತ್ರ. ಚಿತ್ರ ರಚಿಸುವಾಗ ವೀಡಿಯೊ ಚಿತ್ರೀಕರಿಸಿ ಇಟ್ಟುಕೊಳ್ಳಬೇಕು: ಆಯ್ಕೆ ಸಮಿತಿ ಕೇಳಿದರೆ ಅದನ್ನು ಕಳುಹಿಸಬೇಕು.',
            ),
          ),
          p(
            'The works must be your own original work, and the details you give must be true and complete. An application with someone else’s work or with false details can be rejected, and the fee is not returned.',
            'ಕಲಾಕೃತಿಗಳು ನಿಮ್ಮ ಸ್ವಂತ ಮೂಲ ಕೃತಿಗಳಾಗಿರಬೇಕು ಮತ್ತು ನೀವು ನೀಡುವ ವಿವರಗಳು ಸತ್ಯ ಹಾಗೂ ಪೂರ್ಣವಾಗಿರಬೇಕು. ಬೇರೆಯವರ ಕೃತಿ ಅಥವಾ ತಪ್ಪು ವಿವರಗಳಿರುವ ಅರ್ಜಿಯನ್ನು ತಿರಸ್ಕರಿಸಬಹುದು; ಅಂತಹ ಸಂದರ್ಭದಲ್ಲಿ ಶುಲ್ಕವನ್ನು ಹಿಂತಿರುಗಿಸಲಾಗುವುದಿಲ್ಲ.',
          ),
        ],
      },
      {
        h: p('Fees and payment', 'ಶುಲ್ಕ ಮತ್ತು ಪಾವತಿ'),
        body: [
          list(
            p(`Senior category: ${SENIOR} for each application.`, `ಹಿರಿಯರ ವಿಭಾಗ: ಪ್ರತಿ ಅರ್ಜಿಗೆ ${SENIOR}.`),
            p(`Junior category: ${JUNIOR} for each application.`, `ಕಿರಿಯರ ವಿಭಾಗ: ಪ್ರತಿ ಅರ್ಜಿಗೆ ${JUNIOR}.`),
            p(`Mehendi competition: ${MEHENDI} for each registration.`, `ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆ: ಪ್ರತಿ ನೋಂದಣಿಗೆ ${MEHENDI}.`),
            p('Rangoli competition: registration is free.', 'ರಂಗೋಲಿ ಸ್ಪರ್ಧೆ: ನೋಂದಣಿ ಉಚಿತ.'),
            p(`A space for a mehendi stall at Kadri Park, with one table and one chair (no stall structure): ${STALL} for all three days.`, `ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ಮೆಹೆಂದಿ ಮಳಿಗೆಗೆ ಸ್ಥಳ, ಒಂದು ಮೇಜು ಮತ್ತು ಒಂದು ಕುರ್ಚಿಯೊಂದಿಗೆ (ಮಳಿಗೆಯ ರಚನೆ ಇಲ್ಲ): ಮೂರೂ ದಿನಗಳಿಗೆ ${STALL}.`),
          ),
          p(
            'Fees are in Indian rupees and are paid online on this website through Razorpay, by UPI, card or net banking. We do not see or store your card, UPI or bank details. Your application is complete only when the fee is paid.',
            'ಶುಲ್ಕ ಭಾರತೀಯ ರೂಪಾಯಿಗಳಲ್ಲಿದ್ದು, ಈ ಜಾಲತಾಣದಲ್ಲೇ ರೇಜರ್‌ಪೇ ಮೂಲಕ UPI, ಕಾರ್ಡ್ ಅಥವಾ ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್‌ನಲ್ಲಿ ಪಾವತಿಸಬೇಕು. ನಿಮ್ಮ ಕಾರ್ಡ್, UPI ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ನಾವು ನೋಡುವುದಿಲ್ಲ, ಸಂಗ್ರಹಿಸುವುದೂ ಇಲ್ಲ. ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರವೇ ನಿಮ್ಮ ಅರ್ಜಿ ಪೂರ್ಣವಾಗುತ್ತದೆ.',
          ),
          { ...p('The fee is not refundable. The refund and cancellation policy explains the few exceptions.', 'ಶುಲ್ಕವನ್ನು ಮರುಪಾವತಿಸಲಾಗುವುದಿಲ್ಲ. ಕೆಲವು ವಿನಾಯಿತಿಗಳನ್ನು ಮರುಪಾವತಿ ಮತ್ತು ರದ್ದತಿ ನೀತಿಯಲ್ಲಿ ವಿವರಿಸಲಾಗಿದೆ.'), link: 'refund' },
        ],
      },
      {
        h: p('Last date', 'ಕೊನೆಯ ದಿನ'),
        body: [
          p(
            'The last date to apply and pay is 28 December 2026 (Indian time). Applications are not accepted after that.',
            'ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಶುಲ್ಕ ಪಾವತಿಸಲು ಕೊನೆಯ ದಿನ 28 ಡಿಸೆಂಬರ್ 2026 (ಭಾರತೀಯ ಕಾಲಮಾನ). ಆ ನಂತರ ಅರ್ಜಿಗಳನ್ನು ಸ್ವೀಕರಿಸಲಾಗುವುದಿಲ್ಲ.',
          ),
          p(
            'For the Mehendi competition, the last date to register and pay is 6 January 2027 (Indian time).',
            'ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆಗೆ ನೋಂದಾಯಿಸಿ ಶುಲ್ಕ ಪಾವತಿಸಲು ಕೊನೆಯ ದಿನ 6 ಜನವರಿ 2027 (ಭಾರತೀಯ ಕಾಲಮಾನ).',
          ),
        ],
      },
      {
        h: p('Selection and prizes', 'ಆಯ್ಕೆ ಮತ್ತು ಬಹುಮಾನಗಳು'),
        body: [
          list(
            p(
              'Senior category: a jury of national-level painters reviews the entries. Selected artists are invited to compete and exhibit at Kadri Park from 8 to 10 January 2027. Prizes: two awards of ₹20,000 each, and ten medals with certificates.',
              'ಹಿರಿಯರ ವಿಭಾಗ: ರಾಷ್ಟ್ರಮಟ್ಟದ ಚಿತ್ರಕಲಾವಿದರ ಆಯ್ಕೆ ಸಮಿತಿ ಅರ್ಜಿಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ. ಆಯ್ಕೆಯಾದ ಕಲಾವಿದರನ್ನು 2027ರ ಜನವರಿ 8ರಿಂದ 10ರವರೆಗೆ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ಸ್ಪರ್ಧೆ ಮತ್ತು ಪ್ರದರ್ಶನಕ್ಕೆ ಆಹ್ವಾನಿಸಲಾಗುತ್ತದೆ. ಬಹುಮಾನಗಳು: ತಲಾ ₹20,000ದ ಎರಡು ಪ್ರಶಸ್ತಿಗಳು ಮತ್ತು ಹತ್ತು ಪದಕ ಹಾಗೂ ಪ್ರಮಾಣಪತ್ರಗಳು.',
            ),
            p(
              'Junior category: the jury reviews the entries online. Prizes, each with a certificate: ₹20,000, ₹15,000, ₹10,000, ₹5,000, and five prizes of ₹2,000 each.',
              'ಕಿರಿಯರ ವಿಭಾಗ: ಆಯ್ಕೆ ಸಮಿತಿ ಚಿತ್ರಗಳನ್ನು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸುತ್ತದೆ. ಪ್ರಮಾಣಪತ್ರದೊಂದಿಗೆ ಬಹುಮಾನಗಳು: ₹20,000, ₹15,000, ₹10,000, ₹5,000 ಮತ್ತು ತಲಾ ₹2,000ದ ಐದು ಬಹುಮಾನಗಳು.',
            ),
            p('Every participant receives a participation e-certificate, to download from this website as soon as the fee is paid.', 'ಶುಲ್ಕ ಪಾವತಿಸಿದ ತಕ್ಷಣ ಭಾಗವಹಿಸುವ ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ಭಾಗವಹಿಸುವಿಕೆ ಇ-ಪ್ರಮಾಣಪತ್ರವನ್ನು ಈ ವೆಬ್‌ಸೈಟ್‌ನಿಂದ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು.'),
          ),
          p(
            'Mehendi and Rangoli competitions: in each, the cash prizes are ₹3,000 for 1st place, ₹2,000 for 2nd and ₹1,000 for 3rd.',
            'ಮೆಹೆಂದಿ ಮತ್ತು ರಂಗೋಲಿ ಸ್ಪರ್ಧೆಗಳು: ಪ್ರತಿಯೊಂದರಲ್ಲೂ ನಗದು ಬಹುಮಾನಗಳು ಪ್ರಥಮ ₹3,000, ದ್ವಿತೀಯ ₹2,000, ತೃತೀಯ ₹1,000.',
          ),
          p('The decision of the jury is final.', 'ಆಯ್ಕೆ ಸಮಿತಿಯ ತೀರ್ಮಾನವೇ ಅಂತಿಮ.'),
        ],
      },
      {
        h: p('Your artworks and your details', 'ನಿಮ್ಮ ಕಲಾಕೃತಿಗಳು ಮತ್ತು ವಿವರಗಳು'),
        body: [
          {
            ...p(
              'You keep the copyright in your artworks. We use the photographs and details you send to run the competition, as the privacy policy explains.',
              'ನಿಮ್ಮ ಕಲಾಕೃತಿಗಳ ಹಕ್ಕುಸ್ವಾಮ್ಯ ನಿಮ್ಮದೇ ಆಗಿರುತ್ತದೆ. ನೀವು ಕಳುಹಿಸುವ ಛಾಯಾಚಿತ್ರ ಮತ್ತು ವಿವರಗಳನ್ನು ಗೋಪ್ಯತಾ ನೀತಿಯಲ್ಲಿ ವಿವರಿಸಿದಂತೆ ಸ್ಪರ್ಧೆ ನಡೆಸಲು ಬಳಸುತ್ತೇವೆ.',
            ),
            link: 'privacy',
          },
        ],
      },
      {
        h: p('This website', 'ಈ ಜಾಲತಾಣ'),
        body: [
          p(
            'The text, photographs and artwork on this website belong to the organisers or to the artists who made them. Please do not reuse them commercially without permission. We try to keep everything here correct, but the programme of the fair can change.',
            'ಈ ಜಾಲತಾಣದಲ್ಲಿರುವ ಬರಹ, ಛಾಯಾಚಿತ್ರ ಮತ್ತು ಕಲಾಕೃತಿಗಳು ಆಯೋಜಕರಿಗೆ ಅಥವಾ ಅವುಗಳನ್ನು ರಚಿಸಿದ ಕಲಾವಿದರಿಗೆ ಸೇರಿವೆ. ಅನುಮತಿಯಿಲ್ಲದೆ ಅವುಗಳನ್ನು ವಾಣಿಜ್ಯ ಉದ್ದೇಶಕ್ಕೆ ಬಳಸಬೇಡಿ. ಇಲ್ಲಿನ ಮಾಹಿತಿ ಸರಿಯಾಗಿರುವಂತೆ ನೋಡಿಕೊಳ್ಳುತ್ತೇವೆ; ಆದರೆ ಮೇಳದ ಕಾರ್ಯಕ್ರಮದಲ್ಲಿ ಬದಲಾವಣೆಗಳಾಗಬಹುದು.',
          ),
        ],
      },
      {
        h: p('Our responsibility', 'ನಮ್ಮ ಹೊಣೆಗಾರಿಕೆ'),
        body: [
          p(
            'We are not responsible for failures of networks, banks or payment services that are outside our control. As far as the law allows, our liability for any claim about an application is limited to the fee paid for it.',
            'ನಮ್ಮ ನಿಯಂತ್ರಣದಲ್ಲಿಲ್ಲದ ನೆಟ್‌ವರ್ಕ್, ಬ್ಯಾಂಕ್ ಅಥವಾ ಪಾವತಿ ಸೇವೆಗಳ ವೈಫಲ್ಯಗಳಿಗೆ ನಾವು ಹೊಣೆಯಲ್ಲ. ಕಾನೂನು ಅನುಮತಿಸುವ ಮಟ್ಟಿಗೆ, ಅರ್ಜಿಗೆ ಸಂಬಂಧಿಸಿದ ಯಾವುದೇ ಹಕ್ಕೊತ್ತಾಯದಲ್ಲಿ ನಮ್ಮ ಹೊಣೆಗಾರಿಕೆ ಆ ಅರ್ಜಿಗೆ ಪಾವತಿಸಿದ ಶುಲ್ಕಕ್ಕೆ ಸೀಮಿತವಾಗಿರುತ್ತದೆ.',
          ),
        ],
      },
      {
        h: p('Changes and governing law', 'ಬದಲಾವಣೆಗಳು ಮತ್ತು ಅನ್ವಯವಾಗುವ ಕಾನೂನು'),
        body: [
          p(
            'We may update these terms; the date at the top of the page shows the latest version. These terms are governed by the laws of India, and the courts in Mangaluru, Karnataka have jurisdiction.',
            'ಈ ನಿಯಮಗಳನ್ನು ನಾವು ಪರಿಷ್ಕರಿಸಬಹುದು; ಪುಟದ ಮೇಲ್ಭಾಗದ ದಿನಾಂಕವು ಇತ್ತೀಚಿನ ಆವೃತ್ತಿಯನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಈ ನಿಯಮಗಳಿಗೆ ಭಾರತದ ಕಾನೂನುಗಳು ಅನ್ವಯಿಸುತ್ತವೆ; ಕರ್ನಾಟಕದ ಮಂಗಳೂರಿನ ನ್ಯಾಯಾಲಯಗಳಿಗೆ ವ್ಯಾಪ್ತಿ ಇರುತ್ತದೆ.',
          ),
        ],
      },
    ],
  },

  privacy: {
    file: '/privacy.html',
    short: p('Privacy', 'ಗೋಪ್ಯತೆ'),
    title: p('Privacy policy', 'ಗೋಪ್ಯತಾ ನೀತಿ'),
    intro: p(
      'This page explains what Sharadhi Prathishtana (R), Mangaluru (“the organisers”, “we”) collects through this website, why, and who sees it.',
      'ಶರಧಿ ಪ್ರತಿಷ್ಠಾನ (ರಿ), ಮಂಗಳೂರು (“ಆಯೋಜಕರು”, “ನಾವು”) ಈ ಜಾಲತಾಣದ ಮೂಲಕ ಯಾವ ಮಾಹಿತಿಯನ್ನು, ಏಕೆ ಸಂಗ್ರಹಿಸುತ್ತದೆ ಮತ್ತು ಅದನ್ನು ಯಾರು ನೋಡುತ್ತಾರೆ ಎಂಬುದನ್ನು ಈ ಪುಟ ವಿವರಿಸುತ್ತದೆ.',
    ),
    sections: [
      {
        h: p('What we collect when you apply', 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವಾಗ ನಾವು ಸಂಗ್ರಹಿಸುವ ಮಾಹಿತಿ'),
        body: [
          list(
            p(
              'Your name, mobile number, email address, date of birth, city and state, your main medium, and the short note about yourself if you write one.',
              'ನಿಮ್ಮ ಹೆಸರು, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ, ಇಮೇಲ್ ವಿಳಾಸ, ಜನ್ಮ ದಿನಾಂಕ, ಊರು ಮತ್ತು ರಾಜ್ಯ, ನಿಮ್ಮ ಪ್ರಮುಖ ಮಾಧ್ಯಮ ಮತ್ತು ನಿಮ್ಮ ಬಗ್ಗೆ ಬರೆದ ಕಿರು ಟಿಪ್ಪಣಿ (ಬರೆದಿದ್ದರೆ).',
            ),
            p(
              'The photographs of your artworks, with the title, medium and size you give for each.',
              'ನಿಮ್ಮ ಕಲಾಕೃತಿಗಳ ಛಾಯಾಚಿತ್ರಗಳು ಮತ್ತು ಪ್ರತಿಯೊಂದಕ್ಕೆ ನೀವು ನೀಡುವ ಶೀರ್ಷಿಕೆ, ಮಾಧ್ಯಮ ಮತ್ತು ಅಳತೆ.',
            ),
            p(
              'The payment record: the amount, whether it is paid, and the order and payment numbers from Razorpay.',
              'ಪಾವತಿಯ ದಾಖಲೆ: ಮೊತ್ತ, ಪಾವತಿಯಾಗಿದೆಯೇ ಎಂಬುದು ಮತ್ತು ರೇಜರ್‌ಪೇ ನೀಡುವ ಆರ್ಡರ್ ಹಾಗೂ ಪಾವತಿ ಸಂಖ್ಯೆಗಳು.',
            ),
          ),
          p(
            'We do not receive or store your card number, UPI PIN or bank password. Those are entered on Razorpay’s payment page and stay with Razorpay.',
            'ನಿಮ್ಮ ಕಾರ್ಡ್ ಸಂಖ್ಯೆ, UPI ಪಿನ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್ ನಮಗೆ ತಲುಪುವುದಿಲ್ಲ, ನಾವು ಸಂಗ್ರಹಿಸುವುದೂ ಇಲ್ಲ. ಅವುಗಳನ್ನು ರೇಜರ್‌ಪೇ ಪಾವತಿ ಪುಟದಲ್ಲಿ ನಮೂದಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಅವು ರೇಜರ್‌ಪೇ ಬಳಿಯೇ ಇರುತ್ತವೆ.',
          ),
        ],
      },
      {
        h: p('When you register for the Golden Book of World Records event', 'ಗೋಲ್ಡನ್ ಬುಕ್ ಆಫ್ ವರ್ಲ್ಡ್ ರೆಕಾರ್ಡ್ಸ್ ಕಾರ್ಯಕ್ರಮಕ್ಕೆ ನೋಂದಾಯಿಸುವಾಗ'),
        body: [
          list(
            p(
              'For a student: the student’s name, class and school, the name of a parent or guardian, a mobile number, the city and, if you give one, an email address.',
              'ವಿದ್ಯಾರ್ಥಿಗೆ: ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು, ತರಗತಿ ಮತ್ತು ಶಾಲೆ, ಪೋಷಕರ ಅಥವಾ ಪಾಲಕರ ಹೆಸರು, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ, ಊರು ಮತ್ತು ನೀವು ನೀಡಿದರೆ ಇಮೇಲ್ ವಿಳಾಸ.',
            ),
            p(
              'For a school, an institution or an art teacher: its name, the address or the place of teaching, the name of the person in charge, a mobile number, the city, the number of students taking part and, if you give one, an email address.',
              'ಶಾಲೆ, ಸಂಸ್ಥೆ ಅಥವಾ ಚಿತ್ರಕಲಾ ಶಿಕ್ಷಕರಿಗೆ: ಹೆಸರು, ವಿಳಾಸ ಅಥವಾ ಕಲಿಸುವ ಸ್ಥಳ, ಜವಾಬ್ದಾರಿ ವಹಿಸಿರುವವರ ಹೆಸರು, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ, ಊರು, ಭಾಗವಹಿಸುವ ವಿದ್ಯಾರ್ಥಿಗಳ ಸಂಖ್ಯೆ ಮತ್ತು ನೀವು ನೀಡಿದರೆ ಇಮೇಲ್ ವಿಳಾಸ.',
            ),
          ),
          p(
            'This registration is free, so no payment details are taken. We ask for the mobile number of a parent, guardian, school or teacher, not of the child. We use these details only to plan the event, to prepare the certificates, medals and mementos, and to tell you the reporting time and other arrangements. A parent, guardian, school or teacher who registers a student confirms that the student’s family agrees.',
            'ಈ ನೋಂದಣಿ ಉಚಿತ; ಆದ್ದರಿಂದ ಪಾವತಿಯ ವಿವರಗಳನ್ನು ಪಡೆಯುವುದಿಲ್ಲ. ನಾವು ಕೇಳುವುದು ಮಗುವಿನ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನಲ್ಲ; ಪೋಷಕರ, ಪಾಲಕರ, ಶಾಲೆಯ ಅಥವಾ ಶಿಕ್ಷಕರ ಸಂಖ್ಯೆಯನ್ನು. ಈ ವಿವರಗಳನ್ನು ಕಾರ್ಯಕ್ರಮವನ್ನು ಯೋಜಿಸಲು, ಪ್ರಮಾಣಪತ್ರ, ಮೆಡಲ್ ಮತ್ತು ಸ್ಮರಣಿಕೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲು ಹಾಗೂ ಹಾಜರಾಗಬೇಕಾದ ಸಮಯ ಮತ್ತು ಇತರ ವ್ಯವಸ್ಥೆಗಳನ್ನು ನಿಮಗೆ ತಿಳಿಸಲು ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ. ವಿದ್ಯಾರ್ಥಿಯನ್ನು ನೋಂದಾಯಿಸುವ ಪೋಷಕರು, ಪಾಲಕರು, ಶಾಲೆ ಅಥವಾ ಶಿಕ್ಷಕರು ವಿದ್ಯಾರ್ಥಿಯ ಕುಟುಂಬದ ಒಪ್ಪಿಗೆ ಇದೆ ಎಂದು ದೃಢೀಕರಿಸುತ್ತಾರೆ.',
          ),
        ],
      },
      {
        h: p('When you only visit', 'ಜಾಲತಾಣಕ್ಕೆ ಭೇಟಿ ನೀಡಿದಾಗ'),
        body: [
          list(
            p('This website has no advertising and no tracking or analytics cookies.', 'ಈ ಜಾಲತಾಣದಲ್ಲಿ ಜಾಹೀರಾತುಗಳಿಲ್ಲ; ಟ್ರ್ಯಾಕಿಂಗ್ ಅಥವಾ ಅನಲಿಟಿಕ್ಸ್ ಕುಕೀಗಳೂ ಇಲ್ಲ.'),
            p(
              'Your own browser remembers a few things on your device: the language and colour you chose, a draft of the form until you close the tab, and the reference of your application so that you can return to pay.',
              'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಕೆಲವು ವಿಷಯಗಳನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ನೆನಪಿಟ್ಟುಕೊಳ್ಳುತ್ತದೆ: ನೀವು ಆಯ್ದ ಭಾಷೆ ಮತ್ತು ಬಣ್ಣ, ಟ್ಯಾಬ್ ಮುಚ್ಚುವವರೆಗೆ ಅರ್ಜಿಯ ಕರಡು, ಮತ್ತು ಮತ್ತೆ ಬಂದು ಪಾವತಿಸಲು ಅನುಕೂಲವಾಗುವಂತೆ ನಿಮ್ಮ ಅರ್ಜಿಯ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ.',
            ),
            p(
              'Like every website, our server sees the internet address (IP address) of your device. We use it only to keep the service safe, for example to limit repeated attempts.',
              'ಎಲ್ಲ ಜಾಲತಾಣಗಳಂತೆ ನಮ್ಮ ಸರ್ವರ್‌ಗೂ ನಿಮ್ಮ ಸಾಧನದ ಇಂಟರ್ನೆಟ್ ವಿಳಾಸ (IP ವಿಳಾಸ) ಕಾಣಿಸುತ್ತದೆ. ಸೇವೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿಡಲು ಮಾತ್ರ, ಉದಾಹರಣೆಗೆ ಪುನರಾವರ್ತಿತ ಪ್ರಯತ್ನಗಳನ್ನು ಮಿತಿಗೊಳಿಸಲು, ಅದನ್ನು ಬಳಸುತ್ತೇವೆ.',
            ),
          ),
        ],
      },
      {
        h: p('Why we use it', 'ಮಾಹಿತಿಯನ್ನು ಏಕೆ ಬಳಸುತ್ತೇವೆ'),
        body: [
          list(
            p('To receive your application and take the participation fee.', 'ನಿಮ್ಮ ಅರ್ಜಿಯನ್ನು ಸ್ವೀಕರಿಸಲು ಮತ್ತು ಭಾಗವಹಿಸುವಿಕೆ ಶುಲ್ಕ ಪಡೆಯಲು.'),
            p('To let the jury review your work and decide the results.', 'ಆಯ್ಕೆ ಸಮಿತಿ ನಿಮ್ಮ ಕೃತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಫಲಿತಾಂಶ ನಿರ್ಧರಿಸಲು.'),
            p('To contact you about your application, the competition and the fair.', 'ನಿಮ್ಮ ಅರ್ಜಿ, ಸ್ಪರ್ಧೆ ಮತ್ತು ಮೇಳದ ಬಗ್ಗೆ ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಲು.'),
            p('To prepare certificates and prizes, and to keep our accounts as the law requires.', 'ಪ್ರಮಾಣಪತ್ರ ಮತ್ತು ಬಹುಮಾನಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲು ಹಾಗೂ ಕಾನೂನಿನ ಪ್ರಕಾರ ಲೆಕ್ಕಪತ್ರ ಇಡಲು.'),
          ),
        ],
      },
      {
        h: p('Who sees it', 'ಮಾಹಿತಿಯನ್ನು ಯಾರು ನೋಡುತ್ತಾರೆ'),
        body: [
          list(
            p('The organisers and the members of the jury.', 'ಆಯೋಜಕರು ಮತ್ತು ಆಯ್ಕೆ ಸಮಿತಿಯ ಸದಸ್ಯರು.'),
            p(
              'Razorpay, which handles the payment. It receives your name, email address, mobile number and the amount.',
              'ಪಾವತಿಯನ್ನು ನಿರ್ವಹಿಸುವ ರೇಜರ್‌ಪೇ. ಅದಕ್ಕೆ ನಿಮ್ಮ ಹೆಸರು, ಇಮೇಲ್ ವಿಳಾಸ, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಮೊತ್ತ ತಲುಪುತ್ತದೆ.',
            ),
            p(
              'Google Drive, where the organisers keep your artwork photographs, filed under your name and application reference.',
              'ಗೂಗಲ್ ಡ್ರೈವ್. ನಿಮ್ಮ ಕಲಾಕೃತಿಗಳ ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಆಯೋಜಕರು ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಅರ್ಜಿಯ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಅಲ್ಲಿ ಇಡುತ್ತಾರೆ.',
            ),
            p(
              'Google services that the pages load (fonts, the photographs and the map) receive the internet address of your device, as they do on any website that uses them.',
              'ಪುಟಗಳು ಬಳಸುವ ಗೂಗಲ್ ಸೇವೆಗಳಿಗೆ (ಅಕ್ಷರ ವಿನ್ಯಾಸ, ಛಾಯಾಚಿತ್ರಗಳು ಮತ್ತು ನಕ್ಷೆ), ಅವುಗಳನ್ನು ಬಳಸುವ ಯಾವುದೇ ಜಾಲತಾಣದಲ್ಲಿರುವಂತೆ, ನಿಮ್ಮ ಸಾಧನದ ಇಂಟರ್ನೆಟ್ ವಿಳಾಸ ತಲುಪುತ್ತದೆ.',
            ),
          ),
          p(
            'We do not sell your information or use it for advertising. We share it with others only when the law requires us to.',
            'ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ನಾವು ಮಾರಾಟ ಮಾಡುವುದಿಲ್ಲ, ಜಾಹೀರಾತಿಗೂ ಬಳಸುವುದಿಲ್ಲ. ಕಾನೂನು ಕೇಳಿದಾಗ ಮಾತ್ರ ಬೇರೆಯವರೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳುತ್ತೇವೆ.',
          ),
        ],
      },
      {
        h: p('Applicants under 18', '18 ವರ್ಷದೊಳಗಿನ ಅರ್ಜಿದಾರರು'),
        body: [
          p(
            'The junior category is for ages 10 to 17. A junior applies with the consent of a parent or guardian. The parent or guardian can ask us to show, correct or delete the child’s details at any time.',
            'ಕಿರಿಯರ ವಿಭಾಗ 10ರಿಂದ 17 ವರ್ಷದವರಿಗೆ. ಕಿರಿಯರು ತಂದೆ, ತಾಯಿ ಅಥವಾ ಪೋಷಕರ ಒಪ್ಪಿಗೆಯೊಂದಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬೇಕು. ಮಗುವಿನ ವಿವರಗಳನ್ನು ತೋರಿಸಲು, ತಿದ್ದಲು ಅಥವಾ ಅಳಿಸಲು ಪೋಷಕರು ಯಾವಾಗ ಬೇಕಾದರೂ ನಮ್ಮನ್ನು ಕೇಳಬಹುದು.',
          ),
        ],
      },
      {
        h: p('How long we keep it, and how we protect it', 'ಎಷ್ಟು ಕಾಲ ಇಡುತ್ತೇವೆ ಮತ್ತು ಹೇಗೆ ರಕ್ಷಿಸುತ್ತೇವೆ'),
        body: [
          p(
            'We keep applications until the competition and its accounts are complete, and for as long after that as the law requires. Applications can be opened only by the organisers, behind a password, and payments are made on Razorpay’s secure page. No system is perfectly secure, but we take reasonable care.',
            'ಸ್ಪರ್ಧೆ ಮತ್ತು ಅದರ ಲೆಕ್ಕಪತ್ರ ಪೂರ್ಣಗೊಳ್ಳುವವರೆಗೆ ಹಾಗೂ ಆ ನಂತರ ಕಾನೂನು ಕೇಳುವಷ್ಟು ಕಾಲ ಅರ್ಜಿಗಳನ್ನು ಇಡುತ್ತೇವೆ. ಅರ್ಜಿಗಳನ್ನು ಆಯೋಜಕರು ಮಾತ್ರ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ತೆರೆಯಬಹುದು; ಪಾವತಿಗಳು ರೇಜರ್‌ಪೇಯ ಸುರಕ್ಷಿತ ಪುಟದಲ್ಲಿ ನಡೆಯುತ್ತವೆ. ಯಾವ ವ್ಯವಸ್ಥೆಯೂ ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತವಲ್ಲ; ಆದರೂ ನಾವು ಸೂಕ್ತ ಎಚ್ಚರಿಕೆ ವಹಿಸುತ್ತೇವೆ.',
          ),
        ],
      },
      {
        h: p('Your choices', 'ನಿಮ್ಮ ಆಯ್ಕೆಗಳು'),
        body: [
          {
            ...p(
              'You can ask us to show you the details we hold about you, to correct them, or to delete them. Deleting an application before the results withdraws it from the competition, and the fee is not refunded. To ask, or to raise a concern about your information, use the details on the contact page.',
              'ನಿಮ್ಮ ಬಗ್ಗೆ ನಮ್ಮಲ್ಲಿರುವ ವಿವರಗಳನ್ನು ತೋರಿಸಲು, ತಿದ್ದಲು ಅಥವಾ ಅಳಿಸಲು ನೀವು ಕೇಳಬಹುದು. ಫಲಿತಾಂಶಕ್ಕೆ ಮೊದಲು ಅರ್ಜಿಯನ್ನು ಅಳಿಸಿದರೆ ಅದು ಸ್ಪರ್ಧೆಯಿಂದ ಹಿಂದೆ ಸರಿದಂತೆ; ಶುಲ್ಕವನ್ನು ಮರುಪಾವತಿಸಲಾಗುವುದಿಲ್ಲ. ಕೇಳಲು ಅಥವಾ ನಿಮ್ಮ ಮಾಹಿತಿಯ ಬಗ್ಗೆ ದೂರು ನೀಡಲು ಸಂಪರ್ಕ ಪುಟದಲ್ಲಿರುವ ವಿವರಗಳನ್ನು ಬಳಸಿ.',
            ),
            link: 'contact',
          },
          p(
            'We may update this policy; the date at the top of the page shows the latest version.',
            'ಈ ನೀತಿಯನ್ನು ನಾವು ಪರಿಷ್ಕರಿಸಬಹುದು; ಪುಟದ ಮೇಲ್ಭಾಗದ ದಿನಾಂಕವು ಇತ್ತೀಚಿನ ಆವೃತ್ತಿಯನ್ನು ಸೂಚಿಸುತ್ತದೆ.',
          ),
        ],
      },
    ],
  },

  refund: {
    file: '/refund.html',
    short: p('Refunds', 'ಮರುಪಾವತಿ'),
    title: p('Refund and cancellation policy', 'ಮರುಪಾವತಿ ಮತ್ತು ರದ್ದತಿ ನೀತಿ'),
    intro: p(
      'The participation fee for the Kala Parba 2027 art competition is not refundable once it is paid. This page explains the fee, the few cases in which money is returned, and how to ask.',
      'ಕಲಾಪರ್ಬ 2027 ಚಿತ್ರಕಲಾ ಸ್ಪರ್ಧೆಯ ಭಾಗವಹಿಸುವಿಕೆ ಶುಲ್ಕವನ್ನು ಒಮ್ಮೆ ಪಾವತಿಸಿದ ನಂತರ ಮರುಪಾವತಿಸಲಾಗುವುದಿಲ್ಲ. ಶುಲ್ಕ, ಹಣ ಹಿಂತಿರುಗಿಸುವ ಕೆಲವು ಸಂದರ್ಭಗಳು ಮತ್ತು ಕೇಳುವ ವಿಧಾನವನ್ನು ಈ ಪುಟ ವಿವರಿಸುತ್ತದೆ.',
    ),
    sections: [
      {
        h: p('The fee', 'ಶುಲ್ಕ'),
        body: [
          list(
            p(`Senior category (18 and above): ${SENIOR}.`, `ಹಿರಿಯರ ವಿಭಾಗ (18 ವರ್ಷ ಮೇಲ್ಪಟ್ಟವರು): ${SENIOR}.`),
            p(`Junior category (10 to 17): ${JUNIOR}.`, `ಕಿರಿಯರ ವಿಭಾಗ (10ರಿಂದ 17 ವರ್ಷ): ${JUNIOR}.`),
            p(`Mehendi competition (any age): ${MEHENDI}.`, `ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆ (ಯಾವುದೇ ವಯಸ್ಸು): ${MEHENDI}.`),
            p('Rangoli competition (any age): free, so there is nothing to refund.', 'ರಂಗೋಲಿ ಸ್ಪರ್ಧೆ (ಯಾವುದೇ ವಯಸ್ಸು): ಉಚಿತ; ಆದ್ದರಿಂದ ಮರುಪಾವತಿಯ ಪ್ರಶ್ನೆ ಇಲ್ಲ.'),
            p(`A stall at Kadri Park, for all three days: ${STALL}.`, `ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ಮಳಿಗೆ, ಮೂರೂ ದಿನಗಳಿಗೆ: ${STALL}.`),
          ),
          p(
            'The fee is charged once, in Indian rupees, when you apply. It is paid through Razorpay by UPI, card or net banking.',
            'ಅರ್ಜಿ ಸಲ್ಲಿಸುವಾಗ ಶುಲ್ಕವನ್ನು ಒಮ್ಮೆ ಮಾತ್ರ, ಭಾರತೀಯ ರೂಪಾಯಿಗಳಲ್ಲಿ ಪಡೆಯಲಾಗುತ್ತದೆ. ರೇಜರ್‌ಪೇ ಮೂಲಕ UPI, ಕಾರ್ಡ್ ಅಥವಾ ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್‌ನಲ್ಲಿ ಪಾವತಿಸಬೇಕು.',
          ),
        ],
      },
      {
        h: p('No refund once the fee is paid', 'ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರ ಮರುಪಾವತಿ ಇಲ್ಲ'),
        body: [
          p('The fee covers receiving and judging your entry. It is not returned if:', 'ಶುಲ್ಕವು ನಿಮ್ಮ ಅರ್ಜಿಯ ಸ್ವೀಕಾರ ಮತ್ತು ಮೌಲ್ಯಮಾಪನಕ್ಕಾಗಿ. ಈ ಸಂದರ್ಭಗಳಲ್ಲಿ ಅದನ್ನು ಹಿಂತಿರುಗಿಸಲಾಗುವುದಿಲ್ಲ:'),
          list(
            p('you withdraw or cancel your application;', 'ನೀವು ಅರ್ಜಿಯನ್ನು ಹಿಂಪಡೆದರೆ ಅಥವಾ ರದ್ದುಪಡಿಸಿದರೆ;'),
            p('the jury does not select your work, or you do not win a prize;', 'ಆಯ್ಕೆ ಸಮಿತಿ ನಿಮ್ಮ ಕೃತಿಯನ್ನು ಆಯ್ಕೆ ಮಾಡದಿದ್ದರೆ ಅಥವಾ ನಿಮಗೆ ಬಹುಮಾನ ಬರದಿದ್ದರೆ;'),
            p('you are selected but cannot come to the fair;', 'ನೀವು ಆಯ್ಕೆಯಾಗಿಯೂ ಮೇಳಕ್ಕೆ ಬರಲು ಸಾಧ್ಯವಾಗದಿದ್ದರೆ;'),
            p(
              'your application is rejected because the work is not your own, the details are false, or the rules are not followed.',
              'ಕೃತಿ ನಿಮ್ಮದಲ್ಲದ, ವಿವರಗಳು ತಪ್ಪಾಗಿರುವ ಅಥವಾ ನಿಯಮಗಳನ್ನು ಪಾಲಿಸದ ಕಾರಣಕ್ಕೆ ಅರ್ಜಿ ತಿರಸ್ಕೃತವಾದರೆ.',
            ),
          ),
        ],
      },
      {
        h: p('When we return your money', 'ಹಣವನ್ನು ಯಾವಾಗ ಹಿಂತಿರುಗಿಸುತ್ತೇವೆ'),
        body: [
          p('We refund the full amount when:', 'ಈ ಸಂದರ್ಭಗಳಲ್ಲಿ ಪೂರ್ಣ ಮೊತ್ತವನ್ನು ಮರುಪಾವತಿಸುತ್ತೇವೆ:'),
          list(
            p('you were charged more than once for the same application (the extra payment is returned);', 'ಒಂದೇ ಅರ್ಜಿಗೆ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಬಾರಿ ಹಣ ಕಡಿತವಾಗಿದ್ದರೆ (ಹೆಚ್ಚುವರಿ ಪಾವತಿಯನ್ನು ಹಿಂತಿರುಗಿಸಲಾಗುತ್ತದೆ);'),
            p(
              'money left your account but your application was not completed, and your bank has not reversed it;',
              'ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತವಾಗಿಯೂ ಅರ್ಜಿ ಪೂರ್ಣಗೊಳ್ಳದಿದ್ದರೆ ಮತ್ತು ಬ್ಯಾಂಕ್ ಆ ಹಣವನ್ನು ಹಿಂತಿರುಗಿಸದಿದ್ದರೆ;',
            ),
            p('the organisers cancel the competition.', 'ಆಯೋಜಕರು ಸ್ಪರ್ಧೆಯನ್ನು ರದ್ದುಪಡಿಸಿದರೆ.'),
          ),
          p(
            'If the fair is postponed, your application stays valid for the new dates.',
            'ಮೇಳವನ್ನು ಮುಂದೂಡಿದರೆ, ನಿಮ್ಮ ಅರ್ಜಿ ಹೊಸ ದಿನಾಂಕಗಳಿಗೂ ಮಾನ್ಯವಾಗಿರುತ್ತದೆ.',
          ),
        ],
      },
      {
        h: p('How to ask for a refund', 'ಮರುಪಾವತಿ ಕೇಳುವ ವಿಧಾನ'),
        body: [
          {
            ...p(
              `Call the organisers on ${PHONE}, or use the details on the contact page. Keep these ready: your reference (it looks like KP27-ABC123), the mobile number you applied with, the Razorpay payment ID, and the date and amount of the payment.`,
              `ಆಯೋಜಕರಿಗೆ ${PHONE} ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ಸಂಪರ್ಕ ಪುಟದಲ್ಲಿರುವ ವಿವರಗಳನ್ನು ಬಳಸಿ. ಇವುಗಳನ್ನು ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ: ನಿಮ್ಮ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ (KP27-ABC123 ರೀತಿಯದು), ಅರ್ಜಿಯಲ್ಲಿ ನೀಡಿದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ, ರೇಜರ್‌ಪೇ ಪಾವತಿ ಐಡಿ ಹಾಗೂ ಪಾವತಿಯ ದಿನಾಂಕ ಮತ್ತು ಮೊತ್ತ.`,
            ),
            link: 'contact',
          },
          p(
            'We check each request and reply within 7 working days. An approved refund is sent through Razorpay to the account or card you paid from, and usually arrives within 5 to 7 working days after that.',
            'ಪ್ರತಿ ಮನವಿಯನ್ನು ಪರಿಶೀಲಿಸಿ 7 ಕೆಲಸದ ದಿನಗಳೊಳಗೆ ಉತ್ತರಿಸುತ್ತೇವೆ. ಅನುಮೋದಿತ ಮರುಪಾವತಿಯನ್ನು ರೇಜರ್‌ಪೇ ಮೂಲಕ ನೀವು ಪಾವತಿಸಿದ ಖಾತೆ ಅಥವಾ ಕಾರ್ಡ್‌ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ; ಸಾಮಾನ್ಯವಾಗಿ ಆ ನಂತರ 5ರಿಂದ 7 ಕೆಲಸದ ದಿನಗಳಲ್ಲಿ ಅದು ತಲುಪುತ್ತದೆ.',
          ),
        ],
      },
      {
        h: p('If a payment does not go through', 'ಪಾವತಿ ಪೂರ್ಣಗೊಳ್ಳದಿದ್ದರೆ'),
        body: [
          p(
            'Do not pay again straight away. An application is complete only when the fee is paid; you then see “Application received” with your reference. If you did not see that and money has left your account, open the application form again on the same phone or computer: if the payment went through, it shows your reference. If it did not, banks usually return the money on their own within 5 to 7 working days; if that does not happen, contact us with your mobile number.',
            'ತಕ್ಷಣ ಮತ್ತೆ ಪಾವತಿಸಬೇಡಿ. ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರವೇ ಅರ್ಜಿ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ; ಆಗ “ಅರ್ಜಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ” ಎಂಬ ಸಂದೇಶ ಮತ್ತು ನಿಮ್ಮ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ಕಾಣಿಸುತ್ತದೆ. ಅದು ಕಾಣಿಸದೆ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತವಾಗಿದ್ದರೆ, ಅದೇ ಫೋನ್ ಅಥವಾ ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲಿ ಅರ್ಜಿ ನಮೂನೆಯನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ: ಪಾವತಿ ಯಶಸ್ವಿಯಾಗಿದ್ದರೆ ನಿಮ್ಮ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ಅಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ. ಯಶಸ್ವಿಯಾಗದಿದ್ದರೆ, ಸಾಮಾನ್ಯವಾಗಿ ಬ್ಯಾಂಕ್‌ಗಳು 5ರಿಂದ 7 ಕೆಲಸದ ದಿನಗಳಲ್ಲಿ ಆ ಹಣವನ್ನು ತಾವೇ ಹಿಂತಿರುಗಿಸುತ್ತವೆ; ಹಾಗಾಗದಿದ್ದರೆ ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ.',
          ),
        ],
      },
    ],
  },

  shipping: {
    file: '/shipping.html',
    short: p('Delivery', 'ವಿತರಣೆ'),
    title: p('Shipping and delivery policy', 'ಸಾಗಣೆ ಮತ್ತು ವಿತರಣೆ ನೀತಿ'),
    intro: p(
      'Nothing is shipped. The fee paid on this website is for taking part in the Kala Parba 2027 art competition; we do not sell or send any goods.',
      'ಯಾವುದೇ ವಸ್ತುವನ್ನು ಸಾಗಿಸಲಾಗುವುದಿಲ್ಲ. ಈ ಜಾಲತಾಣದಲ್ಲಿ ಪಾವತಿಸುವ ಶುಲ್ಕವು ಕಲಾಪರ್ಬ 2027 ಚಿತ್ರಕಲಾ ಸ್ಪರ್ಧೆಯಲ್ಲಿ ಭಾಗವಹಿಸಲು ಮಾತ್ರ; ನಾವು ಯಾವುದೇ ಸರಕುಗಳನ್ನು ಮಾರಾಟ ಮಾಡುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದೂ ಇಲ್ಲ.',
    ),
    sections: [
      {
        h: p('What you receive, and when', 'ನಿಮಗೆ ಏನು, ಯಾವಾಗ ಸಿಗುತ್ತದೆ'),
        body: [
          list(
            p(
              'Confirmation: as soon as the fee is paid, your reference (it looks like KP27-ABC123) is shown on the screen. Write it down or take a screenshot. No email or SMS is sent.',
              'ದೃಢೀಕರಣ: ಶುಲ್ಕ ಪಾವತಿಯಾದ ತಕ್ಷಣ ನಿಮ್ಮ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ (KP27-ABC123 ರೀತಿಯದು) ಪರದೆಯ ಮೇಲೆ ಕಾಣಿಸುತ್ತದೆ. ಅದನ್ನು ಬರೆದಿಟ್ಟುಕೊಳ್ಳಿ ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ತೆಗೆದುಕೊಳ್ಳಿ. ಇಮೇಲ್ ಅಥವಾ SMS ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.',
            ),
            p(
              'Participation certificate: available to download from this website once your registration is complete.',
              'ಭಾಗವಹಿಸುವಿಕೆ ಪ್ರಮಾಣಪತ್ರ: ನಿಮ್ಮ ನೋಂದಣಿ ಪೂರ್ಣಗೊಂಡ ನಂತರ ಈ ಜಾಲತಾಣದಿಂದ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿಕೊಳ್ಳಬಹುದು.',
            ),
            p(
              'Results: shown under “Already applied? Check your status” on the home page, with your reference and mobile number.',
              'ಫಲಿತಾಂಶ: ಮುಖಪುಟದ “ಈಗಾಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದೀರಾ? ಸ್ಥಿತಿ ನೋಡಿ” ಅಡಿಯಲ್ಲಿ, ನಿಮ್ಮ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ನೋಡಬಹುದು.',
            ),
            p(
              'Prizes, medals and prize certificates: handed over in person at the fair, at Kadri Park, Mangaluru, between 8 and 10 January 2027. They are not sent by post or courier.',
              'ಬಹುಮಾನ, ಪದಕ ಮತ್ತು ಬಹುಮಾನ ಪ್ರಮಾಣಪತ್ರಗಳು: 2027ರ ಜನವರಿ 8ರಿಂದ 10ರ ನಡುವೆ ಮಂಗಳೂರಿನ ಕದ್ರಿ ಪಾರ್ಕ್‌ನಲ್ಲಿ ನಡೆಯುವ ಮೇಳದಲ್ಲಿ ನೇರವಾಗಿ ನೀಡಲಾಗುತ್ತದೆ. ಅಂಚೆ ಅಥವಾ ಕೊರಿಯರ್ ಮೂಲಕ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.',
            ),
          ),
        ],
      },
      {
        h: p('No delivery charges', 'ವಿತರಣಾ ಶುಲ್ಕ ಇಲ್ಲ'),
        body: [
          p(
            'There are no shipping or delivery charges. The participation fee is the only amount collected on this website.',
            'ಸಾಗಣೆ ಅಥವಾ ವಿತರಣಾ ಶುಲ್ಕ ಇಲ್ಲ. ಈ ಜಾಲತಾಣದಲ್ಲಿ ಪಡೆಯುವ ಏಕೈಕ ಮೊತ್ತ ಭಾಗವಹಿಸುವಿಕೆ ಶುಲ್ಕ.',
          ),
        ],
      },
    ],
  },

  contact: {
    file: '/contact.html',
    short: p('Contact', 'ಸಂಪರ್ಕ'),
    title: p('Contact us', 'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ'),
    intro: p(
      'Kala Parba 2027 is organised by Sharadhi Prathishtana (R), Mangaluru. For questions about the fair, an application, a payment or a refund, reach us here.',
      'ಕಲಾಪರ್ಬ 2027 ಅನ್ನು ಶರಧಿ ಪ್ರತಿಷ್ಠಾನ (ರಿ), ಮಂಗಳೂರು ಆಯೋಜಿಸುತ್ತದೆ. ಮೇಳ, ಅರ್ಜಿ, ಪಾವತಿ ಅಥವಾ ಮರುಪಾವತಿಯ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ ಇಲ್ಲಿ ಸಂಪರ್ಕಿಸಿ.',
    ),
    // The contact card itself is drawn by the page from site.js.
    sections: [
      {
        h: p('About an application or a payment', 'ಅರ್ಜಿ ಅಥವಾ ಪಾವತಿಯ ಬಗ್ಗೆ'),
        body: [
          p(
            'When you call, keep two things ready: your reference (it looks like KP27-ABC123) and the mobile number you applied with. For a payment, also keep the Razorpay payment ID.',
            'ಕರೆ ಮಾಡುವಾಗ ನಿಮ್ಮ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ (KP27-ABC123 ರೀತಿಯದು) ಮತ್ತು ಅರ್ಜಿಯಲ್ಲಿ ನೀಡಿದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ. ಪಾವತಿಯ ಬಗ್ಗೆಯಾದರೆ ರೇಜರ್‌ಪೇ ಪಾವತಿ ಐಡಿಯನ್ನೂ ಇಟ್ಟುಕೊಳ್ಳಿ.',
          ),
        ],
      },
    ],
  },
}
