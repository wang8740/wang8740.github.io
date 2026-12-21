# 👋 Xinran Wang — Personal Homepage

This repository contains the source code for my personal website.

🔗 Live site: https://wang8740.github.io

---

## 🌟 About Me

I am a researcher working in machine learning and AI, with interests in:
- Trustworthy and Responsible AI
- Large Language Models and Alignment

This site serves as a place to share my background, experience, projects, and contact information.

---

## 📌 What You'll Find on the Website

- Professional background and CV
- Research interests and publications
- Selected projects and technical work
- Talks, presentations
- Ways to get in touch

---

## Corrections and Feedback

If you notice any typos, errors, or outdated information on the website, I would greatly appreciate your feedback.  
Please feel free to contact me at **wang8740@umn.edu**.

---

## License

© Xinran Wang. All rights reserved. Content may not be reproduced without permission.

## Maintenance

Edit the English and Simplified Chinese homepages together. Keep the homepage talk selections concise. The complete year-by-year records for the online CVs are in includes/talks.en.html and includes/talks.zh.html. The Chinese PDF also reads the latter. The static build produces a profile, a searchable publication directory and an HTML CV in each language. All content, fonts and public PDFs are served locally. JavaScript only enhances reading controls and filtering. Analytics are requested after load on the production host.

Keep the publication titles and total on both homepages aligned with publications.json. List each published work once, with complete author order, a stable ID, a primary source, the correct venue and any verified distinction. Use the same ID across languages. The build checks the publication list, internal links, fragment IDs, canonical URLs and the two PDF files.

Replace both public CV PDFs in place for each edition. Check their author metadata, text extraction, dates, links and absence of private contact details. Synchronize the edition dates, verified honors and position in the HTML and build.mjs. Keep nominations separate from awards. The generated sitemap, robots.txt, llms.txt and structured profile and article data are included in dist/.

Run npm run build to validate and generate dist/. Run npm run dev for local review. Only the dist/ directory is published. A push to main triggers GitHub Pages deployment.
