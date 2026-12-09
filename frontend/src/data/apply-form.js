// Wording for the online application form, the payment step and the status check.
// Each entry is { en, kn }; some are functions that take a value.

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry',
]

export const media = {
  watercolour: { en: 'Watercolour', kn: 'ಜಲವರ್ಣ' },
  acrylic: { en: 'Acrylic', kn: 'ಆಕ್ರಿಲಿಕ್' },
  oil: { en: 'Oil', kn: 'ತೈಲವರ್ಣ' },
}

export const form = {
  title: { en: 'Artist application', kn: 'ಕಲಾವಿದರ ಅರ್ಜಿ' },
  // The main button, wherever it is full size. The small header pill uses applyShort.
  participate: { en: 'Participate in competition', kn: 'ಸ್ಪರ್ಧೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿ' },
  // The button inside each of the two competition panels.
  register: { en: 'Register now', kn: 'ಈಗಲೇ ನೋಂದಾಯಿಸಿ' },
  applyShort: { en: 'Apply now', kn: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿ' },
  sectionNote: {
    en: (fee, juniorFee) => `Fill in the form, add your artwork photographs and pay the fee (${fee} senior, ${juniorFee} junior), all on this page.`,
    kn: (fee, juniorFee) => `ಅರ್ಜಿ ಭರ್ತಿ ಮಾಡಿ, ಕಲಾಕೃತಿಗಳ ಛಾಯಾಚಿತ್ರ ಸೇರಿಸಿ ಮತ್ತು ಶುಲ್ಕವನ್ನು (ಹಿರಿಯರಿಗೆ ${fee}, ಕಿರಿಯರಿಗೆ ${juniorFee}) ಇಲ್ಲಿಯೇ ಪಾವತಿಸಿ.`,
  },
  checkStatus: { en: 'Already applied? Check your status', kn: 'ಈಗಾಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದೀರಾ? ಸ್ಥಿತಿ ನೋಡಿ' },
  steps: [
    { en: 'About you', kn: 'ನಿಮ್ಮ ವಿವರ' },
    { en: 'Your artworks', kn: 'ಕಲಾಕೃತಿಗಳು' },
    { en: 'Review and pay', kn: 'ಪರಿಶೀಲನೆ ಮತ್ತು ಪಾವತಿ' },
  ],
  stepOf: { en: (n, total) => `Step ${n} of ${total}`, kn: (n, total) => `ಹಂತ ${n} / ${total}` },
  optional: { en: 'optional', kn: 'ಐಚ್ಛಿಕ' },
  back: { en: 'Back', kn: 'ಹಿಂದೆ' },
  next: { en: 'Continue', kn: 'ಮುಂದುವರಿಸಿ' },
  close: { en: 'Close', kn: 'ಮುಚ್ಚಿ' },
  leave: {
    en: 'Close the application? The photographs you added will have to be added again.',
    kn: 'ಅರ್ಜಿಯನ್ನು ಮುಚ್ಚಬೇಕೆ? ಸೇರಿಸಿದ ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಮತ್ತೆ ಸೇರಿಸಬೇಕಾಗುತ್ತದೆ.',
  },
  fixErrors: { en: 'Please check the answers marked in red.', kn: 'ಕೆಂಪು ಬಣ್ಣದಲ್ಲಿ ಗುರುತಿಸಿದ ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.' },

  about: {
    heading: { en: 'Tell us about yourself', kn: 'ನಿಮ್ಮ ಬಗ್ಗೆ ತಿಳಿಸಿ' },
    intro: {
      en: 'Three short steps: your details, your artwork photographs, and the fee.',
      kn: 'ಮೂರು ಸರಳ ಹಂತಗಳು: ನಿಮ್ಮ ವಿವರ, ಕಲಾಕೃತಿಗಳ ಛಾಯಾಚಿತ್ರ ಮತ್ತು ಶುಲ್ಕ.',
    },
  },
  // The first step is laid out as four cards.
  groups: {
    category: {
      title: { en: 'Your category', kn: 'ನಿಮ್ಮ ವಿಭಾಗ' },
      hint: {
        en: 'Your date of birth places you in the senior or the junior competition, and sets the fee.',
        kn: 'ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕದ ಆಧಾರದಲ್ಲಿ ಹಿರಿಯರ ಅಥವಾ ಕಿರಿಯರ ಸ್ಪರ್ಧೆ ಮತ್ತು ಶುಲ್ಕ ನಿರ್ಧಾರವಾಗುತ್ತದೆ.',
      },
      yours: { en: 'Yours', kn: 'ನಿಮ್ಮದು' },
      // When the form was opened from one competition's own button.
      chosenHint: {
        senior: { en: 'You are registering for the senior competition. Enter your date of birth to confirm your age.', kn: 'ನೀವು ಹಿರಿಯರ ಸ್ಪರ್ಧೆಗೆ ನೋಂದಾಯಿಸುತ್ತಿದ್ದೀರಿ. ವಯಸ್ಸನ್ನು ಖಚಿತಪಡಿಸಲು ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕ ನಮೂದಿಸಿ.' },
        junior: { en: 'You are registering for the junior competition. Enter your date of birth to confirm your age.', kn: 'ನೀವು ಕಿರಿಯರ ಸ್ಪರ್ಧೆಗೆ ನೋಂದಾಯಿಸುತ್ತಿದ್ದೀರಿ. ವಯಸ್ಸನ್ನು ಖಚಿತಪಡಿಸಲು ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕ ನಮೂದಿಸಿ.' },
      },
      // The date of birth belongs to the other competition.
      other: {
        senior: { en: 'Your date of birth puts you in the senior category (ages 18 and above).', kn: 'ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕದ ಪ್ರಕಾರ ನೀವು ಹಿರಿಯರ ವಿಭಾಗಕ್ಕೆ (18 ವರ್ಷ ಮತ್ತು ಮೇಲ್ಪಟ್ಟವರು) ಸೇರುತ್ತೀರಿ.' },
        junior: { en: 'Your date of birth puts you in the junior category (ages 10 to 17).', kn: 'ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕದ ಪ್ರಕಾರ ನೀವು ಕಿರಿಯರ ವಿಭಾಗಕ್ಕೆ (10ರಿಂದ 17 ವರ್ಷ) ಸೇರುತ್ತೀರಿ.' },
      },
      switchTo: {
        senior: { en: 'Switch to the senior category', kn: 'ಹಿರಿಯರ ವಿಭಾಗಕ್ಕೆ ಬದಲಿಸಿ' },
        junior: { en: 'Switch to the junior category', kn: 'ಕಿರಿಯರ ವಿಭಾಗಕ್ಕೆ ಬದಲಿಸಿ' },
      },
    },
    contact: {
      title: { en: 'Name and contact', kn: 'ಹೆಸರು ಮತ್ತು ಸಂಪರ್ಕ' },
      hint: { en: 'The organisers use these to reach you about your application.', kn: 'ನಿಮ್ಮ ಅರ್ಜಿಯ ಬಗ್ಗೆ ಸಂಪರ್ಕಿಸಲು ಆಯೋಜಕರು ಇವುಗಳನ್ನು ಬಳಸುತ್ತಾರೆ.' },
    },
    place: { title: { en: 'Where you live', kn: 'ನಿಮ್ಮ ಊರು' } },
    art: { title: { en: 'Your art', kn: 'ನಿಮ್ಮ ಕಲೆ' } },
  },
  // The panel beside the form (above it on a phone) that follows the entry as it is filled in.
  summary: {
    title: { en: 'Your entry', kn: 'ನಿಮ್ಮ ಅರ್ಜಿ' },
    pending: { en: 'Shown once you enter your date of birth', kn: 'ಜನ್ಮ ದಿನಾಂಕ ನಮೂದಿಸಿದ ನಂತರ ಕಾಣಿಸುತ್ತದೆ' },
    help: { en: 'Need help? Call the organisers', kn: 'ಸಹಾಯ ಬೇಕೇ? ಆಯೋಜಕರಿಗೆ ಕರೆ ಮಾಡಿ' },
  },
  dobParts: {
    day: { en: 'Day', kn: 'ದಿನ' },
    month: { en: 'Month', kn: 'ತಿಂಗಳು' },
    year: { en: 'Year', kn: 'ವರ್ಷ' },
  },
  // The two age categories; `placed` is shown under the date of birth once it is filled in.
  category: {
    label: { en: 'Category', kn: 'ವಿಭಾಗ' },
    senior: { en: 'Senior category', kn: 'ಹಿರಿಯರ ವಿಭಾಗ' },
    junior: { en: 'Junior category', kn: 'ಕಿರಿಯರ ವಿಭಾಗ' },
    placed: { en: (name, fee) => `${name} · fee ${fee}`, kn: (name, fee) => `${name} · ಶುಲ್ಕ ${fee}` },
    juniorTopic: { en: 'Topic: Vision India 2047', kn: 'ವಿಷಯ: ವಿಷನ್ ಇಂಡಿಯಾ 2047' },
  },
  fields: {
    name: { label: { en: 'Full name', kn: 'ಪೂರ್ಣ ಹೆಸರು' }, hint: { en: 'As it should appear on your certificate.', kn: 'ಪ್ರಮಾಣಪತ್ರದಲ್ಲಿ ಮುದ್ರಿಸಬೇಕಾದ ರೀತಿಯಲ್ಲಿ.' } },
    phone: { label: { en: 'Mobile number', kn: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' }, hint: { en: '10 digits, without +91. You will need this number to check your status later.', kn: '+91 ಇಲ್ಲದೆ 10 ಅಂಕಿಗಳು. ನಂತರ ಅರ್ಜಿಯ ಸ್ಥಿತಿ ನೋಡಲು ಈ ಸಂಖ್ಯೆ ಬೇಕಾಗುತ್ತದೆ.' } },
    email: { label: { en: 'Email address', kn: 'ಇಮೇಲ್ ವಿಳಾಸ' } },
    dob: { label: { en: 'Date of birth', kn: 'ಜನ್ಮ ದಿನಾಂಕ' } },
    city: { label: { en: 'City or town', kn: 'ಊರು / ನಗರ' } },
    state: { label: { en: 'State', kn: 'ರಾಜ್ಯ' }, choose: { en: 'Choose a state', kn: 'ರಾಜ್ಯ ಆಯ್ಕೆ ಮಾಡಿ' } },
    medium: { label: { en: 'Your main medium', kn: 'ನಿಮ್ಮ ಪ್ರಮುಖ ಮಾಧ್ಯಮ' }, hint: { en: 'choose one or more', kn: 'ಒಂದು ಅಥವಾ ಹೆಚ್ಚು ಆಯ್ಕೆ ಮಾಡಿ' } },
    bio: {
      label: { en: 'About you and your work', kn: 'ನಿಮ್ಮ ಮತ್ತು ನಿಮ್ಮ ಕಲೆಯ ಬಗ್ಗೆ' },
      hint: { en: 'A few lines: training, exhibitions, awards.', kn: 'ಕೆಲವು ಸಾಲುಗಳು: ತರಬೇತಿ, ಪ್ರದರ್ಶನಗಳು, ಪ್ರಶಸ್ತಿಗಳು.' },
    },
  },

  works: {
    heading: { en: 'Your recent artworks', kn: 'ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಕಲಾಕೃತಿಗಳು' },
    intro: {
      en: 'Send at least one artwork; you can add up to three. Add one clear photograph of each work. The jury selects artists from these pictures.',
      kn: 'ಕನಿಷ್ಠ ಒಂದು ಕಲಾಕೃತಿ ಕಳುಹಿಸಿ; ಗರಿಷ್ಠ ಮೂರು ಸೇರಿಸಬಹುದು. ಪ್ರತಿ ಕಲಾಕೃತಿಯ ಒಂದು ಸ್ಪಷ್ಟ ಛಾಯಾಚಿತ್ರ ಸೇರಿಸಿ. ಈ ಚಿತ್ರಗಳ ಆಧಾರದಲ್ಲಿ ಆಯ್ಕೆ ಸಮಿತಿ ಕಲಾವಿದರನ್ನು ಆಯ್ಕೆ ಮಾಡುತ್ತದೆ.',
    },
    // The junior category is an online competition on a set topic: one finished painting, in any medium.
    junior: {
      heading: { en: 'Your painting on Vision India 2047', kn: '‘ವಿಷನ್ ಇಂಡಿಯಾ 2047’ ಕುರಿತ ನಿಮ್ಮ ಚಿತ್ರ' },
      intro: {
        en: 'The junior category is an online competition on the topic “Vision India 2047”. Add one clear photograph of your finished painting.',
        kn: 'ಕಿರಿಯರ ವಿಭಾಗವು ‘ವಿಷನ್ ಇಂಡಿಯಾ 2047’ ವಿಷಯದ ಆನ್‌ಲೈನ್ ಸ್ಪರ್ಧೆ. ನಿಮ್ಮ ಪೂರ್ಣಗೊಂಡ ಚಿತ್ರದ ಒಂದು ಸ್ಪಷ್ಟ ಛಾಯಾಚಿತ್ರ ಸೇರಿಸಿ.',
      },
      // The video is not uploaded with the form; the jury asks for it only where it wants proof of the artist's own work.
      video: {
        en: 'Record a video of yourself making this painting, and keep it safe. You do not upload it here: you must send it if the jury asks for it.',
        kn: 'ಈ ಚಿತ್ರ ರಚಿಸುವಾಗ ವೀಡಿಯೊ ಚಿತ್ರೀಕರಿಸಿ, ಜೋಪಾನವಾಗಿ ಇಟ್ಟುಕೊಳ್ಳಿ. ಅದನ್ನು ಇಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಕಿಲ್ಲ: ಆಯ್ಕೆ ಸಮಿತಿ ಕೇಳಿದರೆ ಕಳುಹಿಸಬೇಕು.',
      },
      work: { en: 'Your painting', kn: 'ನಿಮ್ಮ ಚಿತ್ರ' },
    },
    work: { en: (n) => `Artwork ${n}`, kn: (n) => `ಕಲಾಕೃತಿ ${n}` },
    add: { en: 'Add a photograph', kn: 'ಛಾಯಾಚಿತ್ರ ಸೇರಿಸಿ' },
    addHint: { en: 'JPG or PNG, up to 10 MB', kn: 'JPG ಅಥವಾ PNG, ಗರಿಷ್ಠ 10 MB' },
    change: { en: 'Change photo', kn: 'ಚಿತ್ರ ಬದಲಿಸಿ' },
    remove: { en: 'Remove photo', kn: 'ಚಿತ್ರ ತೆಗೆದುಹಾಕಿ' },
    photoOf: { en: (n) => `Photograph of artwork ${n}`, kn: (n) => `ಕಲಾಕೃತಿ ${n}ರ ಛಾಯಾಚಿತ್ರ` },
    title: { en: 'Title', kn: 'ಶೀರ್ಷಿಕೆ' },
    medium: { en: 'Medium', kn: 'ಮಾಧ್ಯಮ' },
    size: { en: 'Size', kn: 'ಅಳತೆ' },
    sizeHint: { en: 'For example 18" × 24"', kn: 'ಉದಾಹರಣೆಗೆ 18" × 24"' },
  },

  review: {
    heading: { en: 'Check and pay', kn: 'ಪರಿಶೀಲಿಸಿ, ಪಾವತಿಸಿ' },
    you: { en: 'Your details', kn: 'ನಿಮ್ಮ ವಿವರ' },
    artworks: { en: 'Your artworks', kn: 'ನಿಮ್ಮ ಕಲಾಕೃತಿಗಳು' },
    edit: { en: 'Edit', kn: 'ತಿದ್ದಿ' },
    agree: {
      senior: {
        en: 'I am 18 or older, these works are my own original paintings, and I accept the rules of the competition.',
        kn: 'ನನಗೆ 18 ವರ್ಷ ಮೇಲ್ಪಟ್ಟಿದೆ, ಈ ಕಲಾಕೃತಿಗಳು ನನ್ನ ಸ್ವಂತ ಮೂಲ ಕೃತಿಗಳು ಮತ್ತು ಸ್ಪರ್ಧೆಯ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೇನೆ.',
      },
      junior: {
        en: 'I am between 10 and 17 years old, this is my own original painting on the topic “Vision India 2047”, my parent or guardian agrees to this application and payment, and I accept the rules of the competition.',
        kn: 'ನನ್ನ ವಯಸ್ಸು 10ರಿಂದ 17 ವರ್ಷ, ಇದು ‘ವಿಷನ್ ಇಂಡಿಯಾ 2047’ ವಿಷಯದ ನನ್ನ ಸ್ವಂತ ಮೂಲ ಚಿತ್ರ, ಈ ಅರ್ಜಿ ಮತ್ತು ಪಾವತಿಗೆ ನನ್ನ ಪೋಷಕರ ಒಪ್ಪಿಗೆ ಇದೆ ಮತ್ತು ಸ್ಪರ್ಧೆಯ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೇನೆ.',
      },
    },
    fee: { en: 'Participation fee', kn: 'ಭಾಗವಹಿಸುವಿಕೆ ಶುಲ್ಕ' },
    feeNote: {
      en: 'Paid through Razorpay by UPI, card or net banking. Your application is complete once the fee is paid.',
      kn: 'ರೇಜರ್‌ಪೇ ಮೂಲಕ UPI, ಕಾರ್ಡ್ ಅಥವಾ ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್‌ನಲ್ಲಿ ಪಾವತಿ. ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರ ನಿಮ್ಮ ಅರ್ಜಿ ಪೂರ್ಣವಾಗುತ್ತದೆ.',
    },
    submitPay: { en: (fee) => `Submit and pay ${fee}`, kn: (fee) => `ಸಲ್ಲಿಸಿ, ${fee} ಪಾವತಿಸಿ` },
  },

  progress: {
    preparing: { en: 'Preparing your photographs…', kn: 'ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ…' },
    sending: { en: (percent) => `Sending your application… ${percent}%`, kn: (percent) => `ಅರ್ಜಿ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ… ${percent}%` },
    opening: { en: 'Opening the payment window…', kn: 'ಪಾವತಿ ಪುಟ ತೆರೆಯಲಾಗುತ್ತಿದೆ…' },
    confirming: { en: 'Confirming your payment…', kn: 'ಪಾವತಿ ದೃಢೀಕರಿಸಲಾಗುತ್ತಿದೆ…' },
  },

  errors: {
    required: { en: 'Please fill this in.', kn: 'ಇದನ್ನು ಭರ್ತಿ ಮಾಡಿ.' },
    choose: { en: 'Please choose one.', kn: 'ಒಂದನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.' },
    phone: { en: 'Enter a 10-digit mobile number.', kn: '10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.' },
    email: { en: 'Enter a valid email address.', kn: 'ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.' },
    dob: { en: 'Enter your date of birth.', kn: 'ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕ ನಮೂದಿಸಿ.' },
    underAge: { en: 'You must be at least 10 years old to apply.', kn: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಕನಿಷ್ಠ 10 ವರ್ಷ ತುಂಬಿರಬೇಕು.' },
    seniorAge: { en: 'The senior category is for ages 18 and above. Switch to the junior category below.', kn: 'ಹಿರಿಯರ ವಿಭಾಗ 18 ವರ್ಷ ಮತ್ತು ಮೇಲ್ಪಟ್ಟವರಿಗೆ. ಕೆಳಗೆ ಕಿರಿಯರ ವಿಭಾಗಕ್ಕೆ ಬದಲಿಸಿ.' },
    juniorAge: { en: 'The junior category is for ages 10 to 17. Switch to the senior category below.', kn: 'ಕಿರಿಯರ ವಿಭಾಗ 10ರಿಂದ 17 ವರ್ಷದವರಿಗೆ. ಕೆಳಗೆ ಹಿರಿಯರ ವಿಭಾಗಕ್ಕೆ ಬದಲಿಸಿ.' },
    photo: { en: 'Add a photograph of this artwork.', kn: 'ಈ ಕಲಾಕೃತಿಯ ಛಾಯಾಚಿತ್ರ ಸೇರಿಸಿ.' },
    notImage: { en: 'This file is not a JPG, PNG or WebP picture.', kn: 'ಈ ಕಡತ JPG, PNG ಅಥವಾ WebP ಚಿತ್ರವಲ್ಲ.' },
    tooLarge: { en: 'This picture is larger than 10 MB.', kn: 'ಈ ಚಿತ್ರ 10 MB ಗಿಂತ ದೊಡ್ಡದಾಗಿದೆ.' },
    agree: { en: 'Please tick this box to continue.', kn: 'ಮುಂದುವರಿಯಲು ಇದನ್ನು ಗುರುತಿಸಿ.' },
    students: { en: 'Enter a number from 1 to 1,400.', kn: '1ರಿಂದ 1,400ರ ನಡುವಿನ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.' },
    ownCount: { en: 'Enter a number from 0 up to the number of students.', kn: '0ರಿಂದ ವಿದ್ಯಾರ್ಥಿಗಳ ಸಂಖ್ಯೆಯವರೆಗಿನ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.' },
    closed: { en: 'Applications have closed.', kn: 'ಅರ್ಜಿ ಸಲ್ಲಿಕೆ ಮುಕ್ತಾಯವಾಗಿದೆ.' },
    duplicate: {
      en: 'This mobile number already has a paid application. Use "Check your status" to see it.',
      kn: 'ಈ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯಿಂದ ಈಗಾಗಲೇ ಶುಲ್ಕ ಪಾವತಿಸಿದ ಅರ್ಜಿ ಇದೆ. ಅದನ್ನು ನೋಡಲು "ಸ್ಥಿತಿ ನೋಡಿ" ಬಳಸಿ.',
    },
    rateLimited: { en: 'Too many attempts. Please wait a few minutes and try again.', kn: 'ಹೆಚ್ಚು ಪ್ರಯತ್ನಗಳಾಗಿವೆ. ಕೆಲವು ನಿಮಿಷಗಳ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' },
    network: {
      en: 'Could not reach the server. Check your internet connection and try again. Nothing has been lost.',
      kn: 'ಸರ್ವರ್ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ಯಾವುದೂ ಕಳೆದುಹೋಗಿಲ್ಲ.',
    },
    server: { en: 'Something went wrong on our side. Please try again.', kn: 'ನಮ್ಮ ಕಡೆ ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' },
    unavailable: {
      en: (phone) => `Online applications are not available right now. Please call the organisers on ${phone}.`,
      kn: (phone) => `ಆನ್‌ಲೈನ್ ಅರ್ಜಿ ಸದ್ಯ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಆಯೋಜಕರಿಗೆ ${phone} ಗೆ ಕರೆ ಮಾಡಿ.`,
    },
  },

  pay: {
    heading: { en: 'Pay the fee to complete your application', kn: 'ಅರ್ಜಿ ಪೂರ್ಣಗೊಳಿಸಲು ಶುಲ್ಕ ಪಾವತಿಸಿ' },
    pending: {
      en: 'Your application is not complete yet. It is complete only when the fee is paid.',
      kn: 'ನಿಮ್ಮ ಅರ್ಜಿ ಇನ್ನೂ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ. ಶುಲ್ಕ ಪಾವತಿಯಾದ ನಂತರವೇ ಅದು ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.',
    },
    notCompleted: {
      en: (phone) => `The payment was not completed. If money has left your account, do not pay again: call the organisers on ${phone} and give them your mobile number.`,
      kn: (phone) => `ಪಾವತಿ ಪೂರ್ಣಗೊಂಡಿಲ್ಲ. ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತವಾಗಿದ್ದರೆ ಮತ್ತೆ ಪಾವತಿಸಬೇಡಿ: ಆಯೋಜಕರಿಗೆ ${phone} ಗೆ ಕರೆ ಮಾಡಿ ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ತಿಳಿಸಿ.`,
    },
    checkoutUnavailable: {
      en: 'The payment window could not be opened. Check your internet connection and try again.',
      kn: 'ಪಾವತಿ ಪುಟ ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    },
    payNow: { en: (fee) => `Pay ${fee} now`, kn: (fee) => `ಈಗ ${fee} ಪಾವತಿಸಿ` },
    // Shown when the form is opened again on a device that has an application waiting for its fee.
    resumed: {
      en: (name) => `An application for ${name} was filled in on this device, and its fee has not been paid yet.`,
      kn: (name) => `ಈ ಸಾಧನದಲ್ಲಿ ${name} ಅವರ ಹೆಸರಿನಲ್ಲಿ ಅರ್ಜಿ ತುಂಬಲಾಗಿದೆ; ಅದರ ಶುಲ್ಕ ಇನ್ನೂ ಪಾವತಿಯಾಗಿಲ್ಲ.`,
    },
    freshHeading: { en: 'Want to fill in a new form instead?', kn: 'ಬದಲಿಗೆ ಹೊಸ ಅರ್ಜಿ ತುಂಬಬೇಕೆ?' },
    freshBody: {
      en: 'For another artist, or to start again from the beginning. The unpaid application above will not be counted.',
      kn: 'ಬೇರೆ ಕಲಾವಿದರಿಗಾಗಿ, ಅಥವಾ ಮೊದಲಿನಿಂದ ಆರಂಭಿಸಲು. ಮೇಲಿನ ಶುಲ್ಕ ಪಾವತಿಯಾಗದ ಅರ್ಜಿಯನ್ನು ಪರಿಗಣಿಸಲಾಗುವುದಿಲ್ಲ.',
    },
    fresh: { en: 'Fill in a new application', kn: 'ಹೊಸ ಅರ್ಜಿ ತುಂಬಿ' },
    description: { en: 'Participation fee', kn: 'ಭಾಗವಹಿಸುವಿಕೆ ಶುಲ್ಕ' },
    test: {
      badge: { en: 'Test payment', kn: 'ಪರೀಕ್ಷಾ ಪಾವತಿ' },
      body: {
        en: 'Online payment is not switched on yet, so this is a practice screen. No money will be taken.',
        kn: 'ಆನ್‌ಲೈನ್ ಪಾವತಿ ಇನ್ನೂ ಚಾಲನೆಯಾಗಿಲ್ಲ; ಇದು ಅಭ್ಯಾಸದ ಪುಟ. ಯಾವುದೇ ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ.',
      },
      succeed: { en: 'Pretend the payment succeeded', kn: 'ಪಾವತಿ ಯಶಸ್ವಿಯಾಯಿತು ಎಂದು ಭಾವಿಸಿ' },
      cancel: { en: 'Pretend the payment was cancelled', kn: 'ಪಾವತಿ ರದ್ದಾಯಿತು ಎಂದು ಭಾವಿಸಿ' },
    },
  },

  done: {
    stamp: { en: 'Received', kn: 'ಸ್ವೀಕೃತ' },
    heading: { en: 'Application received', kn: 'ಅರ್ಜಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ' },
    thanks: { en: (name) => `Thank you, ${name}.`, kn: (name) => `ಧನ್ಯವಾದಗಳು, ${name}.` },
    reference: { en: 'Your reference', kn: 'ನಿಮ್ಮ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ' },
    keep: {
      en: 'Write this down or take a screenshot. You need it, with your mobile number, to check your status.',
      kn: 'ಇದನ್ನು ಬರೆದಿಟ್ಟುಕೊಳ್ಳಿ ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ತೆಗೆದುಕೊಳ್ಳಿ. ಸ್ಥಿತಿ ನೋಡಲು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಇದು ಬೇಕಾಗುತ್ತದೆ.',
    },
    copy: { en: 'Copy', kn: 'ನಕಲಿಸಿ' },
    copied: { en: 'Copied', kn: 'ನಕಲಾಗಿದೆ' },
    paid: { en: (fee) => `Fee paid: ${fee}`, kn: (fee) => `ಶುಲ್ಕ ಪಾವತಿಯಾಗಿದೆ: ${fee}` },
    paymentId: { en: 'Payment ID', kn: 'ಪಾವತಿ ಐಡಿ' },
    testPaid: { en: 'Test payment recorded. No money was taken.', kn: 'ಪರೀಕ್ಷಾ ಪಾವತಿ ದಾಖಲಾಗಿದೆ. ಯಾವುದೇ ಹಣ ಕಡಿತವಾಗಿಲ್ಲ.' },
    next: { en: 'What happens next', kn: 'ಮುಂದೇನು' },
    juniorNext: {
      en: 'The jury reviews the paintings in the junior category. You can follow your application under “Already applied? Check your status”.',
      kn: 'ಆಯ್ಕೆ ಸಮಿತಿ ಕಿರಿಯರ ವಿಭಾಗದ ಚಿತ್ರಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ. “ಈಗಾಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದೀರಾ? ಸ್ಥಿತಿ ನೋಡಿ” ಮೂಲಕ ನಿಮ್ಮ ಅರ್ಜಿಯ ಸ್ಥಿತಿ ತಿಳಿಯಬಹುದು.',
    },
    juniorVideo: {
      en: 'Keep the video of you making the painting. If the jury asks for it, you must send it.',
      kn: 'ಚಿತ್ರ ರಚಿಸುವಾಗ ಮಾಡಿದ ವೀಡಿಯೊವನ್ನು ಜೋಪಾನವಾಗಿ ಇಟ್ಟುಕೊಳ್ಳಿ. ಆಯ್ಕೆ ಸಮಿತಿ ಕೇಳಿದರೆ ಅದನ್ನು ಕಳುಹಿಸಬೇಕು.',
    },
    finish: { en: 'Done', kn: 'ಮುಗಿಯಿತು' },
  },

  // The participation e-certificate: on the receipt once the fee is paid, and under "Check your status".
  // The certificate itself is in English (src/apply/certificate.js); the name is printed as it was typed.
  certificate: {
    heading: { en: 'Your e-certificate', kn: 'ನಿಮ್ಮ ಇ-ಪ್ರಮಾಣಪತ್ರ' },
    intro: {
      en: 'Your participation certificate is ready. Download it now, or any time later under “Already applied? Check your status”.',
      kn: 'ನಿಮ್ಮ ಭಾಗವಹಿಸುವಿಕೆ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿದೆ. ಈಗಲೇ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ, ಅಥವಾ ನಂತರ ಯಾವಾಗ ಬೇಕಾದರೂ “ಈಗಾಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದೀರಾ? ಸ್ಥಿತಿ ನೋಡಿ” ಮೂಲಕ ಪಡೆಯಿರಿ.',
    },
    preparing: { en: 'Preparing your certificate…', kn: 'ನಿಮ್ಮ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…' },
    pdf: { en: 'Download certificate (PDF)', kn: 'ಪ್ರಮಾಣಪತ್ರ ಡೌನ್‌ಲೋಡ್ (PDF)' },
    image: { en: 'Save as image', kn: 'ಚಿತ್ರವಾಗಿ ಉಳಿಸಿ' },
    alt: { en: (name) => `Certificate of participation for ${name}`, kn: (name) => `${name} ಅವರ ಭಾಗವಹಿಸುವಿಕೆ ಪ್ರಮಾಣಪತ್ರ` },
    failed: {
      en: 'The certificate could not be prepared on this device. Open “Already applied? Check your status” on another phone or computer to download it.',
      kn: 'ಈ ಸಾಧನದಲ್ಲಿ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬೇರೆ ಫೋನ್ ಅಥವಾ ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲಿ “ಈಗಾಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದೀರಾ? ಸ್ಥಿತಿ ನೋಡಿ” ತೆರೆದು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
    },
  },

  status: {
    title: { en: 'Check your application', kn: 'ನಿಮ್ಮ ಅರ್ಜಿಯ ಸ್ಥಿತಿ' },
    intro: {
      en: 'Enter the reference you were given and the mobile number you applied with.',
      kn: 'ನಿಮಗೆ ನೀಡಿದ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ಮತ್ತು ಅರ್ಜಿಯಲ್ಲಿ ನೀಡಿದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
    },
    ref: { en: 'Reference', kn: 'ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ' },
    check: { en: 'Check status', kn: 'ಸ್ಥಿತಿ ನೋಡಿ' },
    notFound: {
      en: 'No application matches this reference and mobile number.',
      kn: 'ಈ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಹೊಂದುವ ಅರ್ಜಿ ಇಲ್ಲ.',
    },
    submitted: { en: 'Submitted on', kn: 'ಸಲ್ಲಿಸಿದ ದಿನ' },
    decision: { en: 'Selection', kn: 'ಆಯ್ಕೆ' },
    payment: { en: 'Fee', kn: 'ಶುಲ್ಕ' },
    states: {
      submitted: { en: 'With the jury. Results have not been announced yet.', kn: 'ಆಯ್ಕೆ ಸಮಿತಿಯ ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ. ಫಲಿತಾಂಶ ಇನ್ನೂ ಪ್ರಕಟವಾಗಿಲ್ಲ.' },
      selected: { en: 'Selected. Congratulations!', kn: 'ಆಯ್ಕೆಯಾಗಿದ್ದೀರಿ. ಅಭಿನಂದನೆಗಳು!' },
      not_selected: { en: 'Not selected this time. Thank you for applying.', kn: 'ಈ ಬಾರಿ ಆಯ್ಕೆಯಾಗಿಲ್ಲ. ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು.' },
    },
    payments: {
      paid: { en: 'Paid', kn: 'ಪಾವತಿಯಾಗಿದೆ' },
      pending: { en: 'Not paid yet', kn: 'ಇನ್ನೂ ಪಾವತಿಯಾಗಿಲ್ಲ' },
    },
    another: { en: 'Check another application', kn: 'ಮತ್ತೊಂದು ಅರ್ಜಿ ನೋಡಿ' },
  },
}
