// Words on the launch screen: the ticking clock that covers the website until
// the organisers launch it (src/launch/). They switch it on, set the time and
// press "Launch now" from their panel at /admin.

export const launch = {
  // Above the countdown, while a launch time is set.
  countingDown: { en: 'The website opens in', kn: 'ವೆಬ್‌ಸೈಟ್ ಲೋಕಾರ್ಪಣೆಗೆ ಇನ್ನು' },
  // In place of the countdown, while no time is set.
  soon: { en: 'Launching soon', kn: 'ಶೀಘ್ರದಲ್ಲೇ ಲೋಕಾರ್ಪಣೆ' },
  soonNote: { en: 'The website is about to be launched. Stay on this page.', kn: 'ವೆಬ್‌ಸೈಟ್ ಶೀಘ್ರದಲ್ಲೇ ಲೋಕಾರ್ಪಣೆಯಾಗಲಿದೆ. ಈ ಪುಟದಲ್ಲೇ ಇರಿ.' },
  // The last ten seconds, and the moment the website opens.
  final: { en: 'Here we go', kn: 'ಲೋಕಾರ್ಪಣೆಗೆ ಕ್ಷಣಗಣನೆ' },
  live: { en: 'We are live!', kn: 'ಲೋಕಾರ್ಪಣೆಯಾಗಿದೆ!' },
  // The Kannada date already ends in "at that time", so it stands on its own.
  on: { en: (when) => `On ${when}`, kn: (when) => when },
  units: {
    days: { en: 'Days', kn: 'ದಿನ' },
    hours: { en: 'Hours', kn: 'ಗಂಟೆ' },
    minutes: { en: 'Minutes', kn: 'ನಿಮಿಷ' },
    seconds: { en: 'Seconds', kn: 'ಸೆಕೆಂಡ್' },
  },
  sound: {
    // A browser stays silent until the visitor touches the page, so the screen asks.
    ask: { en: 'Tap for the ticking sound', kn: 'ಟಿಕ್ ಟಿಕ್ ಶಬ್ದಕ್ಕಾಗಿ ಒತ್ತಿ' },
    off: { en: 'Turn the sound off', kn: 'ಶಬ್ದ ನಿಲ್ಲಿಸಿ' },
    on: { en: 'Turn the sound on', kn: 'ಶಬ್ದ ಹಾಕಿ' },
  },
  clock: { en: 'A clock ticking towards the launch', kn: 'ಲೋಕಾರ್ಪಣೆಯತ್ತ ಸಾಗುತ್ತಿರುವ ಗಡಿಯಾರ' },
  language: { en: 'Language', kn: 'ಭಾಷೆ' },
  // The guest of honour's button (the organisers open it from their panel for a launch ceremony).
  guest: {
    invite: { en: 'Press the button to launch the website', kn: 'ವೆಬ್‌ಸೈಟ್ ಲೋಕಾರ್ಪಣೆಗೆ ಗುಂಡಿ ಒತ್ತಿ' },
    button: { en: 'Launch', kn: 'ಲೋಕಾರ್ಪಣೆ' },
    starting: { en: 'Launching', kn: 'ಲೋಕಾರ್ಪಣೆಯಾಗುತ್ತಿದೆ' },
  },
  // Only organisers see these, on the preview they open from their panel.
  preview: { en: 'Preview: visitors do not see this bar', kn: 'ಮುನ್ನೋಟ: ಈ ಪಟ್ಟಿ ಸಂದರ್ಶಕರಿಗೆ ಕಾಣುವುದಿಲ್ಲ' },
  closePreview: { en: 'Close preview', kn: 'ಮುನ್ನೋಟ ಮುಚ್ಚಿ' },
}
