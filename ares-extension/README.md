# Ares Resume Co-pilot - Chrome Extension

AI-powered Chrome Extension that tailors your resume to any job description.

## Features

- **Job Description Extraction**: Automatically extracts job descriptions from popular job boards (LinkedIn, Naukri, Indeed, Glassdoor)
- **AI-Powered Analysis**: Analyzes your resume against job requirements using OpenAI, Gemini, or free models
- **Match Score**: Get a percentage match score for your resume
- **Keyword Gap Analysis**: Identify missing keywords and skills
- **Tailored Resume Generation**: Generate a customized resume for each job application
- **Master CV Management**: Store and sync your master CV across devices using Firebase
- **PDF Export**: Download tailored resumes as PDF

## Setup

### Prerequisites

- Node.js 18+ and npm
- Firebase project with Authentication and Firestore enabled
- Chrome browser

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```

4. Fill in your Firebase configuration in `.env`:
   ```
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=your-app-id
   VITE_BACKEND_URL=https://your-api-url.execute-api.us-east-1.amazonaws.com/prod
   ```

5. Build the extension:
   ```bash
   npm run build:extension
   ```

6. Load the extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder from this project

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build:extension
```

## Usage

1. Sign in with Google using Firebase Authentication
2. Upload or paste your Master CV in the "Master CV" tab
3. Navigate to a job posting page (LinkedIn, Naukri, etc.)
4. Click the extension icon to extract the job description
5. Go to the "Resume Analyzer" tab and click "Analyze Resume"
6. Review the match score, keyword gaps, and tailored resume
7. Edit the tailored resume as needed and download as PDF

## Project Structure

```
ares-extension/
├── src/
│   ├── components/     # React components
│   ├── content/        # Content scripts
│   ├── background/     # Service worker
│   ├── popup/          # Extension popup UI
│   ├── utils/          # Utilities
│   └── types/          # TypeScript types
├── public/             # Icons, assets
└── manifest.json       # Extension manifest
```

## Technologies

- React 18+
- TypeScript
- Vite
- Tailwind CSS
- Firebase Authentication
- Chrome Extension APIs
- jsPDF

## License

MIT

