# D.T.S Classes – image, actions and feedback update

## Included
- Optimized the existing Saraswati logo asset from 806×800 WebP to 640×635 WebP, reducing it from 97,152 bytes to approximately 77,504 bytes while preserving its artwork and aspect ratio.
- Added a shared toast viewport for successful API mutations and API errors. Existing inline form validation and error messages remain available.
- Added success notifications after login and student registration.
- Removed input placeholder attributes; visible labels remain to identify each field.
- Replaced unfinished public-facing copy with concise, factual availability messages. Removed the unconfigured map/address placeholder panel.
- Updated the Contact page CTA to navigate to the homepage admission enquiry section.
- Verified homepage hash links point to existing section IDs.

## Important
- Official institute phone, WhatsApp, email, address, map location, topper names and results were not supplied, so none have been invented.
- The existing logo was already WebP; it has now been resized and recompressed.
- JSX syntax was checked across the client source. A production build could not complete in this environment because the archived dependencies are missing the platform-specific Rollup binary. Run `npm install` followed by `npm run build --workspace client` before deployment.

## Mobile navigation and contact-link update (2026-12-12)

- Simplified the public footer by removing the duplicate Contact Us navigation item; kept valid program, approach, achiever, About, Courses, Admission, Portal and Contact Details destinations.
- Confirmed the shared Brand component is a React Router link to the homepage, including the logo image, and added a clear accessible title.
- Added optional official institute contact links using `VITE_PUBLIC_PHONE` (`tel:`) and `VITE_PUBLIC_EMAIL` (`mailto:`). No phone number or institute email was present in the project source, so no contact details were invented. Until configured, the page displays a clear availability message.
- Added responsive layout safeguards for public pages, login/register, 404 and all role portals, including compact-screen typography, stacked page headers, responsive forms and contained horizontal table scrolling.
- Improved mobile homepage layout for the hero, learning board, programme cards, approach artwork, enquiry panel and footer.
- Added frontend environment-variable guidance to `.env.example` and README.
