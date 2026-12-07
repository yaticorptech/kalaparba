// Which Drive photos appear where. The full list of files lives in
// drive-manifest.json (refreshed by `npm run sync:drive`); this file only
// picks favourites by Drive file ID and adds captions.
import manifest from './drive-manifest.json'

const folder = (name) => manifest.folders[name]?.files ?? []

// In the 2025 folder, shots from 13 and 15 January are photographs of
// newspaper pages. They belong in "In the press", not the photo gallery.
const isPressShot = (f) => /^2025011[35]_/.test(f.name)

export const galleries = [
  { year: '2026', photos: folder('2026') },
  { year: '2025', photos: folder('2025').filter((f) => !isPressShot(f)) },
]

// Home page "moments" mosaic. `span` controls the tile size on wide screens.
export const moments = [
  { id: '1RpwICEkGK26xal0zDmlqsI6LG40qV20p', year: '2026', span: 'wide', en: 'Thousands of children paint together under the trees', kn: 'ಮರಗಳ ನೆರಳಲ್ಲಿ ಸಾವಿರಾರು ಮಕ್ಕಳ ಚಿತ್ರರಚನೆ' },
  { id: '1yDX8dhUOeHd4l4R282dqoLpT-rsMhEii', year: '2026', span: 'tall', en: 'Yakshagana on the main stage', kn: 'ಮುಖ್ಯ ವೇದಿಕೆಯಲ್ಲಿ ಯಕ್ಷಗಾನ' },
  { id: '1AenekX9Y1QphgNYOTjcJ6grWN_o_Y6CH', year: '2026', en: 'Art stalls along the park walkway', kn: 'ಉದ್ಯಾನದ ಹಾದಿಯುದ್ದಕ್ಕೂ ಕಲಾ ಮಳಿಗೆಗಳು' },
  { id: '1sh7LooQ5331ZmxmfYNsseXcB4ccgC4uu', year: '2026', en: 'Classical dance evening', kn: 'ಶಾಸ್ತ್ರೀಯ ನೃತ್ಯ ಸಂಜೆ' },
  { id: '1PYiWlkYvcUPib2WmCHJG6K2E2gqmIs0o', year: '2026', en: 'Live painting on stage', kn: 'ವೇದಿಕೆಯಲ್ಲಿ ಲೈವ್ ಚಿತ್ರರಚನೆ' },
  { id: '1TpeZg7Q3B20VI1ljpYKDkxLN1dst3Zgb', year: '2025', span: 'wide', en: 'Evening crowds on the art street', kn: 'ಕಲಾ ಬೀದಿಯಲ್ಲಿ ಸಂಜೆಯ ಜನಸಾಗರ' },
  { id: '1o8kzgb6oAPGyV0u3V7gL1lruG_U9O1FQ', year: '2026', en: 'Sculpture on display', kn: 'ಶಿಲ್ಪಕಲಾ ಪ್ರದರ್ಶನ' },
  { id: '1oz1empW4_uo8_kTLyUHXhdqqOGYcveg1', year: '2026', en: 'Young artists at the mega competition', kn: 'ಬೃಹತ್ ಸ್ಪರ್ಧೆಯಲ್ಲಿ ಪುಟಾಣಿ ಕಲಾವಿದರು' },
  { id: '1diIZgzt0PKbu3hJwVcKkJAwUEytOtCOa', year: '2026', span: 'wide', en: 'Flute and tabla recital', kn: 'ಕೊಳಲು – ತಬಲಾ ವಾದನ' },
  { id: '1jkoAS3njz9JUr7TUOZKgETjV_TVnZrZ3', year: '2025', en: 'Dance under the lights', kn: 'ಬೆಳಕಿನ ವೈಭವದಲ್ಲಿ ನೃತ್ಯ' },
  { id: '1t6vlkz9H2btwnHnuHeol6EK8-oykxNLp', year: '2026', en: 'A portrait takes shape on the ground', kn: 'ನೆಲದ ಮೇಲೆ ಮೂಡಿದ ಭಾವಚಿತ್ರ' },
  { id: '1bdhGA7S92rrr_OImf7fi-O9br996oHBi', year: '2026', en: 'Live caricature for visitors', kn: 'ಸಂದರ್ಶಕರಿಗೆ ಲೈವ್ ಕ್ಯಾರಿಕೇಚರ್' },
]

// Photos used beside specific sections.
export const sectionPhotos = {
  about: [
    '1Cr9irbrAjRUehAns3HHt5qEXs7Ls-jz0', // crowd under the trees, 2026
    '11nnC2Hs3MeDVjzSk0IOK6DqCahl0elTP', // stall full of paintings, 2026
    '1LxlaoDcaPK6ts03szjZzxTvrJj4qscv7', // art street under string lights, 2025
  ],
  apply: [
    '1653HpjfJyeLG1KN_FC_sALlhd5b6fI6x', // gallery stall, 2026
    '1EXEyHaQHFEQI-H4nQOc637-kZyqJX6Wj', // painting, 2026
    '1GElPQTXrwJ3mXsmcGZVak_mv_0GD7iL-', // artists with finished works, 2026
  ],
  highlights: {
    record: '1V6HpNNhMlLcWK2m1WEwyJKClNEQqQktU', // hundreds of children painting side by side, 2026 (EBS00424)
    award: '1jA8dCx2MrZgNDXxc4VfJ2csGaJPA_gYQ', // a trophy and certificate being presented on the main stage, 2026 (EBS00855)
    photography: '14H4DIIzDlT59157gyMVMIuXchkiKEd6F', // visitor photographing a family in a stall, 2026 (EBS00892)
    children: '1yLgveM5vN2n_xguj5BQ6X8tjwshUlBym', // boys painting with the crowd behind them, 2026 (EBS00431)
    cartoon: '1eFBgCf799O3rO0zI_Fy70sZU8AhKWC6a', // artist sketching a seated visitor, 2026 (EBS00909)
    installation: '1HhRjteKXeh8GwLvWFtfG4X_bXvq_UIZj', // giant mask installation at dusk, 2025 (20250111_175508)
    rangoli: '1t6vlkz9H2btwnHnuHeol6EK8-oykxNLp',
    yakshagana: '10x2QEHOmdghBC6bq3_X-fBNY5BsrUV2W',
    daily: '1VBpTqVgQniI_DLDYhbmJr3m5j18wDMzg', // an artist showing her work to visitors at her stall, 2026 (EBS00100)
    swachh: '1u2gkxaBJMJeHoxALM8WirlHtyzKgmsey', // sketching on paper among pencils and paints, seen from above, 2026 (EBS00433)
  },
}

// Newspaper coverage of earlier editions.
export const press = [
  '1XOnE-BES2i49Az2UhZJw4l0T3KmxGcf8',
  '1bldVNg_j-00f-ow_e8lEcJaUxGUBLPqO',
  '1xZnoy3lqODYBmRVacpuHnt3wkkvw_Ll8',
  '1HZTbvEar5VL6cIwHj_Xh-_Flkc0k63kZ',
  '1LaUQWOCuK_aSxD-OHwPjKbs40THk8n3b',
  '1U7etNqp9VCdkmuCNLTQd6IeiAgy7gxa8',
]

// The printed 2027 brochure, page by page (01.jpg … 12.jpg).
export const brochure = [
  '18JsgKz6nisamIem5D3T_HbL9Q_RMVcSg',
  '1EIXdUR3eTb47SsOddPrJYwZHiLoQyTQ9',
  '1syPLxWLn-ZfaYZnQZ0EujGoZqsYH7kCt',
  '1adqI43b5ucHseyzw9K-VZUFTfOBelAQb',
  '1B8hQCtqw1Oa-zpVZX4jFz5ZgxO1mY5C_',
  '1XtniLdiE45KH7RMwmBQRTPwMr8ior6UZ',
  '1qarpZ0YAeu2i5IGofljPSni7cUvGzqpz',
  '1dIcPtbKB_eC6rpHi2kZVItwDesfTCFaG',
  '1jh4YfG3qSGh6mFaZqy8Nr6dhEihYX4Tm',
  '1RjJvntgm0-gyWyVZDIQ7HvBSLdcF965j',
  '1d7f7crJRy-nxWR4xPxyKtJT_xXeWfGVP',
  '1DqBxm3n0Fy_L8Z1y4RD9f6Mg0H4etmTB',
]
