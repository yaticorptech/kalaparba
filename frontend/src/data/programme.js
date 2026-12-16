// Three-day programme, as printed in the 2027 brochure (pages 8 to 11), with the Mehendi
// competition added on Sunday (the organisers gave its day and time after the brochure).

export const days = [
  {
    key: 'fri',
    date: '08-01-2027',
    en: { tab: 'Fri 8 Jan', title: 'Day 1 · Friday' },
    kn: { tab: 'ಶುಕ್ರ 8', title: 'ದಿನ 1 · ಶುಕ್ರವಾರ' },
    items: [
      { en: ['9:30 AM onwards', 'Open cartoon and caricature creation session begins for the general public (open to all)'], kn: ['ಬೆಳಿಗ್ಗೆ 9:30ರಿಂದ', 'ಸಾರ್ವಜನಿಕರಿಗಾಗಿ ಕಾರ್ಟೂನ್ ಮತ್ತು ಕ್ಯಾರಿಕೇಚರ್ ರಚನಾ ಉಚಿತ ಸೇಶನ್ ಆರಂಭ'] },
      { special: true, en: ['11:00 AM – 1:00 PM', 'Open interaction and dialogue session with renowned fine artists'], kn: ['ಬೆಳಿಗ್ಗೆ 11:00 – 1:00', 'ಪ್ರಸಿದ್ಧ ಲಲಿತಕಲಾವಿದರೊಂದಿಗೆ ವಿಶೇಷ ಸಂವಾದ ಮತ್ತು ಚರ್ಚಾಗೋಷ್ಠಿ'] },
      { en: ['2:00 – 4:00 PM', 'Rangoli competition and rangoli exhibition'], kn: ['ಮಧ್ಯಾಹ್ನ 2:00 – 4:00', 'ರಂಗೋಲಿ ಸ್ಪರ್ಧೆ ಮತ್ತು ರಂಗೋಲಿ ಪ್ರದರ್ಶನ'] },
      { major: true, en: ['5:00 PM', 'Grand inauguration ceremony of Kala Parba 2027'], kn: ['ಸಂಜೆ 5:00', '‘ಕಲಾಪರ್ಬ 2027’ರ ಭವ್ಯ ಉದ್ಘಾಟನಾ ಸಮಾರಂಭ'] },
      { en: ['5:30 PM', 'Inauguration of art stalls, sculpture displays and photo exhibitions'], kn: ['ಸಂಜೆ 5:30', 'ಕಲಾ ಮಳಿಗೆಗಳು, ಶಿಲ್ಪಕಲೆ ಹಾಗೂ ಛಾಯಾಗ್ರಹಣ ಪ್ರದರ್ಶನಗಳ ಉದ್ಘಾಟನೆ'] },
      { en: ['6:00 PM', 'Flute recital, live on the main stage'], kn: ['ಸಂಜೆ 6:00', 'ಮುಖ್ಯ ವೇದಿಕೆಯಲ್ಲಿ ಲೈವ್ ಕೊಳಲು ವಾದನ ಕಾರ್ಯಕ್ರಮ'] },
      { en: ['Night', 'Cultural splendour: grand Yakshagana performance'], kn: ['ರಾತ್ರಿ', 'ಸಾಂಸ್ಕೃತಿಕ ವೈಭವ: ಭವ್ಯ ಯಕ್ಷಗಾನ ಬಯಲಾಟ ಪ್ರದರ್ಶನ'] },
    ],
  },
  {
    key: 'sat',
    date: '09-01-2027',
    en: { tab: 'Sat 9 Jan', title: 'Day 2 · Saturday' },
    kn: { tab: 'ಶನಿ 9', title: 'ದಿನ 2 · ಶನಿವಾರ' },
    items: [
      { en: ['8:00 – 9:30 AM', 'Yoga training and practical sessions, guided by Dr. Jagadish Shetty Vijay Arvind'], kn: ['ಬೆಳಿಗ್ಗೆ 8:00 – 9:30', 'ಯೋಗ ತರಬೇತಿ ಮತ್ತು ಅಭ್ಯಾಸ (ಮಾರ್ಗದರ್ಶನ: ಡಾ. ಜಗದೀಶ್ ಶೆಟ್ಟಿ ವಿಜಯ್ ಅರವಿಂದ್)'] },
      { en: ['10:00 AM', 'Theatrical experiment: the play “Jodi”'], kn: ['ಬೆಳಿಗ್ಗೆ 10:00', 'ಪ್ರಯೋಗಾತ್ಮಕ ರಂಗಭೂಮಿ: “ಜೋಡಿ” ನಾಟಕ ಪ್ರದರ್ಶನ'] },
      { special: true, en: ['11:00 AM – 1:00 PM', 'Experience sharing and dialogue with participating visual artists'], kn: ['ಬೆಳಿಗ್ಗೆ 11:00 – 1:00', 'ಭಾಗವಹಿಸಿದ ದೃಶ್ಯಕಲಾವಿದರೊಂದಿಗೆ ಅನುಭವ ಹಂಚಿಕೆ ಮತ್ತು ಮುಕ್ತ ಸಂವಾದ'] },
      { major: true, en: ['2:00 – 5:00 PM', 'Golden Book of World Records event: 1,400 children creating the longest canvas artwork on the theme “Nature and Culture”'], kn: ['ಮಧ್ಯಾಹ್ನ 2:00 – 5:00', 'ಗೋಲ್ಡನ್ ಬುಕ್ ಆಫ್ ವರ್ಲ್ಡ್ ರೆಕಾರ್ಡ್ಸ್ ಸಾಧನೆ: 1,400 ಮಕ್ಕಳಿಂದ “ಪ್ರಕೃತಿ ಮತ್ತು ಸಂಸ್ಕೃತಿ” ವಿಷಯದ ಮೇಲೆ ಅತಿ ಉದ್ದದ ಕ್ಯಾನ್ವಾಸ್ ಕಲಾಕೃತಿ ರಚನೆ'] },
      { major: true, en: ['2:00 PM onwards', 'Children’s mega art competition: a grand competition for over 3,000 children'], kn: ['ಮಧ್ಯಾಹ್ನ 2:00ರಿಂದ', 'ಮಕ್ಕಳ ಬೃಹತ್ ಚಿತ್ರಕಲಾ ಸ್ಪರ್ಧೆ (3,000ಕ್ಕೂ ಹೆಚ್ಚು ಮಕ್ಕಳಿಗೆ ಅವಕಾಶ)'] },
      { en: ['5:00 PM onwards', 'Collective live painting by artists of Vishwakarma Kala Parishat'], kn: ['ಸಂಜೆ 5:00ರಿಂದ', 'ವಿಶ್ವಕರ್ಮ ಕಲಾ ಪರಿಷತ್ ಕಲಾವಿದರಿಂದ ಲೈವ್ ಸಮೂಹ ಚಿತ್ರಕಲಾ ರಚನೆ'] },
      { major: true, en: ['6:00 PM onwards', 'Honouring achievers and National Award ceremony'], kn: ['ಸಂಜೆ 6:00ರಿಂದ', 'ಸಾಧಕರಿಗೆ ಸನ್ಮಾನ ಹಾಗೂ ರಾಷ್ಟ್ರೀಯ ಪ್ರಶಸ್ತಿ ಪ್ರದಾನ ಸಮಾರಂಭ'] },
    ],
  },
  {
    key: 'sun',
    date: '10-01-2027',
    en: { tab: 'Sun 10 Jan', title: 'Day 3 · Sunday, valedictory day' },
    kn: { tab: 'ಭಾನು 10', title: 'ದಿನ 3 · ಭಾನುವಾರ, ಸಮಾರೋಪ ದಿನ' },
    items: [
      { en: ['9:30 – 11:00 AM', '“Swachh Bharat” bookmark live demo: sketches and words on A5 paper'], kn: ['ಬೆಳಿಗ್ಗೆ 9:30 – 11:00', '‘ಸ್ವಚ್ಛ ಭಾರತ್’ ಪರಿಕಲ್ಪನೆಯ ಬುಕ್‌ಮಾರ್ಕ್ ಲೈವ್ ಡೆಮೊ (A5 ಕಾಗದದಲ್ಲಿ ರೇಖಾಚಿತ್ರ)'] },
      { special: true, en: ['11:00 AM – 1:00 PM', 'Open interaction session with renowned fine artists'], kn: ['ಬೆಳಿಗ್ಗೆ 11:00 – 1:00', 'ಪ್ರಸಿದ್ಧ ಲಲಿತಕಲಾವಿದರೊಂದಿಗೆ ವಿಶೇಷ ಸಂವಾದ ಕಾರ್ಯಕ್ರಮ'] },
      { en: ['1:00 – 2:00 PM', 'Lunch break and open viewing of the art exhibitions'], kn: ['ಮಧ್ಯಾಹ್ನ 1:00 – 2:00', 'ಮಧ್ಯಾಹ್ನದ ಭೋಜನ ವಿರಾಮ ಹಾಗೂ ಕಲಾ ಪ್ರದರ್ಶನ ವೀಕ್ಷಣೆ'] },
      { en: ['2:30 – 4:00 PM', 'Mehendi competition'], kn: ['ಮಧ್ಯಾಹ್ನ 2:30 – 4:00', 'ಮೆಹೆಂದಿ ಸ್ಪರ್ಧೆ'] },
      { en: ['3:00 PM', 'Public cartoon and caricature session concludes'], kn: ['ಮಧ್ಯಾಹ್ನ 3:00', 'ಸಾರ್ವಜನಿಕ ಕಾರ್ಟೂನ್ ಮತ್ತು ಕ್ಯಾರಿಕೇಚರ್ ಉಚಿತ ರಚನಾ ಸೇಶನ್ ಮುಕ್ತಾಯ'] },
      { en: ['4:30 PM onwards', 'Cultural dance and music programmes'], kn: ['ಸಂಜೆ 4:30ರಿಂದ', 'ಸಾಂಸ್ಕೃತಿಕ ನೃತ್ಯ ವೈಭವ ಮತ್ತು ಮನರಂಜನಾ ಸಂಗೀತ ಕಾರ್ಯಕ್ರಮ'] },
      { major: true, en: ['5:30 – 7:30 PM', 'Grand valedictory ceremony and prize distribution: felicitation of the world-record artists and awards for contest winners, with a concluding address by dignitaries'], kn: ['ಸಂಜೆ 5:30 – 7:30', 'ಮಹೋನ್ನತ ಸಮಾರೋಪ ಸಮಾರಂಭ ಮತ್ತು ಬಹುಮಾನ ವಿತರಣೆ: ವಿಶ್ವ ದಾಖಲೆ ನಿರ್ಮಿಸಿದ ಮಕ್ಕಳಿಗೆ ಗೌರವ ಹಾಗೂ ವಿವಿಧ ಸ್ಪರ್ಧೆಗಳ ವಿಜೇತರಿಗೆ ಪ್ರಶಸ್ತಿ ವಿತರಣೆ'] },
      { en: ['7:30 PM onwards', 'Mangalarati, vote of thanks and the auspicious conclusion of Kala Parba 2027'], kn: ['ಸಂಜೆ 7:30ರಿಂದ', 'ಮಂಗಳಾರತಿ, ವಂದನಾರ್ಪಣೆ ಹಾಗೂ ಮಂಗಳಕರ ಸಮಾಪನ'] },
    ],
  },
]
