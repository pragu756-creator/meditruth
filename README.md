MediTruth — Patient-friendly Medicine Safety Demo

Overview
- Lightweight client-side demo built with HTML, CSS, and JavaScript.
- Focus: educate patients about medicine purpose, overuse risks, organ impacts, and simple alerts.
- Not a medical diagnosis tool. Always consult a healthcare professional for medical advice.

Features implemented
- Simple email/password mock login and guest mode.
- Onboarding explaining: upload medicine → understand risks → stay safe.
- Patient profile (age, gender, phone) saved to `localStorage` to enable tailored alerts.
- Medicine lookup by name with image preview, purpose, uses, overuse warnings, risk badge (color-coded), organ indicators, and alerts for interactions (e.g., alcohol).
- Large text toggle for readability and simple-language output.

How to run
1. Open `index.html` in your browser (double-click or use a static server).

Notes on sources and trust
- The demo includes example entries; real deployments must connect to verified medical sources (WHO, FDA, peer-reviewed literature) and include clinical review.
- Always surface clear disclaimers; do not replace clinician guidance.

Next steps (suggested)
- Replace the mock DB with a secure backend and verified data sources.
- Add multilingual support and accessibility testing.
- Add secure authentication and privacy controls for storage of profile/phone.
