# Resume Match Checker

A fast, privacy-friendly web app that compares your resume against any job description and shows your match score, missing keywords, and practical resume tips.

Everything runs locally in your browser—no backend, no API keys, and no data leaves your device.

## Features

- **Instant Match Score:** Weighted score combining keyword coverage and basic resume checks.
- **Keyword & Phrase Detection:** Extracts both single terms and common two-word phrases from the job description.
- **Missing & Matched Tags:** Highlights what you already cover and lets you click any missing term to copy it.
- **Resume Essentials Check:** Verifies contact details, measurable numbers, bullet formatting, action verbs, and word count.
- **File Upload & Sample Data:** Paste text directly, upload `.txt` or `.md` files, or test with built-in sample text.
- **Light & Dark Mode:** Automatically respects your system preference and remembers your toggle.
- **Copyable Report:** Export a plain-text summary of your results in one click.

## Project Structure

```text
resume-match-checker/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── README.md
├── LICENSE
└── .gitignore
```

## How to Run Locally

No installation or build tools are required.

### Option 1: Open directly
1. Clone or download this repository.
2. Double-click `index.html` to open it in your browser.

### Option 2: Run with a local server
If you prefer serving it over `localhost`:

```bash
# Using Python 3
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose `main` and `/ (root)`, then click **Save**.
5. Your live site will be available at `https://<your-username>.github.io/<repo-name>/`.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
