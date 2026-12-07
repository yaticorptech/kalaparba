// Every image on the site is served straight from the organiser's Google Drive
// folder. Nothing is copied into this project: we only keep the file ID.

export const DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/1ejHGDpqwZicvBjbzjkl67xsXfgdqUDfd'

/** Primary image endpoint: resized on the fly by Google. */
export const driveImage = (id, width = 1200) =>
  `https://lh3.googleusercontent.com/d/${id}=w${width}`

// Google flattens transparent PNGs onto black when asked for a small size.
// Logos are therefore always requested at this width, which was checked to
// come back with the transparent background intact.
export const TRANSPARENT_WIDTH = 900

/** Fallback endpoint, used if the primary one fails to load. */
const hex16 = (fraction) =>
  Math.round(Math.min(1, Math.max(0, fraction)) * 65535)
    .toString(16)
    .padStart(4, '0')

// Only a rectangle of an image, cut out by Google's image server, so a small
// logo inside a large banner downloads as a small file. `box` is
// [x0, y0, x1, y1] measured on an image of size `natural` ([width, height]).
export const driveRegion = (id, [w, h], [x0, y0, x1, y1], width = 600) =>
  `https://lh3.googleusercontent.com/d/${id}=w${width}-fcrop64=1,${hex16(x0 / w)}${hex16(y0 / h)}${hex16(x1 / w)}${hex16(y1 / h)}`

export const driveThumb = (id, width = 1200) =>
  `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`

/** The file's page on Google Drive (full-resolution view/download). */
export const driveView = (id) => `https://drive.google.com/file/d/${id}/view`

export const driveSrcSet = (id, widths) =>
  widths.map((w) => `${driveImage(id, w)} ${w}w`).join(', ')
