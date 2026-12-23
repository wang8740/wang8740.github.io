# Xinran Wang · 王欣然

[English homepage](https://wang8740.github.io/) · [中文主页](https://wang8740.github.io/zh/) · [Academic CV](https://wang8740.github.io/cv/) · [中文简历](https://wang8740.github.io/zh/cv/) · [Publications](https://wang8740.github.io/publications/) · [ORCID](https://orcid.org/0000-0003-1120-8248)

I am a Senior AI Scientist at Optum, part of UnitedHealth Group, and hold a PhD in Computer Science from the University of Minnesota. I study trustworthy AI, with a focus on language model post-training, risk evaluation and human oversight.

我在美国联合健康集团 Optum 开发可信医疗 AI 系统。博士期间，我主导了实验室的大语言模型对齐研究，关注两个问题。模型能否同时满足多项目标？平均分又会掩盖哪些严重错误？

## Selected research

| First-author paper | Research question | Conference |
| --- | --- | --- |
| [MAP](https://github.com/wang8740/MAP) | Which targets for helpfulness and safety can a model meet together? | [ICLR 2025 Oral](https://iclr.cc/virtual/2025/oral/31865) |
| [Beyond Expectations](https://proceedings.neurips.cc/paper_files/paper/2025/hash/f32edb64f7f18df0442e5b55bdfefd43-Abstract-Conference.html) | How can training improve low-scoring responses that an average can hide? | [NeurIPS 2025 Spotlight](https://neurips.cc/virtual/2025/poster/118057) |

I was selected for Rising Stars in EECS and received the University of Minnesota’s [Doctoral Dissertation Fellowship](https://grad.umn.edu/news-events/news-overview/2025-2026-doctoral-dissertation-fellows).

For research questions, collaborations and corrections, contact [wang8740@umn.edu](mailto:wang8740@umn.edu).

## License

© Xinran Wang. All rights reserved. Content may not be reproduced without permission.

## Maintenance

Edit the English and Simplified Chinese homepages together. Keep the homepage talk selections concise. The complete year-by-year records for the online CVs are in includes/talks.en.html and includes/talks.zh.html. The Chinese PDF also reads the latter. The static build produces a profile, a searchable publication directory and an HTML CV in each language. All content, fonts and public PDFs are served locally. JavaScript only enhances reading controls and filtering. Analytics are requested after load on the production host.

Keep the publication titles and total on both homepages aligned with publications.json. List each published work once, with complete author order, a stable ID, a primary source, the correct venue and any verified distinction. Use the same ID across languages. The build checks the publication list, internal links, fragment IDs, canonical URLs and the two PDF files.

Replace both public CV PDFs in place for each edition. Check their author metadata, text extraction, dates, links and absence of private contact details. Synchronize the edition dates, verified honors and position in the HTML and build.mjs. Keep nominations separate from awards. The generated sitemap, robots.txt, llms.txt and structured profile and article data are included in dist/.

Run npm run build to validate and generate dist/. Run npm run dev for local review. Only the dist/ directory is published. A push to main triggers GitHub Pages deployment.
