// The competition's fees and last date, as the server enforces them.
//
// The website shows the same numbers from frontend/src/data/site.js. The two
// are deployed separately, so change both files together; `npm test` fails
// while they disagree.
export const settings = {
  // Participation fees in rupees. The artist's age on the day they apply decides the category.
  applicationFee: 1000, // senior category: 18 and above
  juniorFee: 500, // junior category: 10 to 17
  // The Mehendi competition at Kadri Park is a competition of its own, open to every age.
  // Registration is online only, and the registration fee is paid with it.
  mehendiFee: 350,
  // A stall at Kadri Park for all three days of Kala Parba (a space with one table and one chair, no
  // stall structure, with breakfast, lunch and evening tea). Booked online, and the stall fee is paid with it.
  stallFee: 3000,
  // Last moment to apply, local time in Mangaluru (IST).
  applyDeadline: '2026-12-28T23:59:59+05:30',
  // The Mehendi competition takes registrations for longer: its own last moment to register.
  mehendiDeadline: '2027-01-06T23:59:59+05:30',

  // The Golden Book of World Records event on Day 2. Registration is free:
  // students, schools and institutions, and art teachers put their names down.
  recordDeadline: '2026-12-28T23:59:59+05:30', // last moment to register
  recordPlaces: 1400, // how many children the event is planned for
}
