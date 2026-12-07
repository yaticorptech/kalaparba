// The competition's fees and last date, as the server enforces them.
//
// The website shows the same numbers from frontend/src/data/site.js. The two
// are deployed separately, so change both files together; `npm test` fails
// while they disagree.
export const settings = {
  // Participation fees in rupees. The artist's age on the day they apply decides the category.
  applicationFee: 1000, // senior category: 18 and above
  juniorFee: 500, // junior category: 10 to 17
  // Last moment to apply, local time in Mangaluru (IST).
  applyDeadline: '2026-12-21T23:59:59+05:30',
}
