# Testing Checklist - Ares Resume Co-pilot MVP

## Extension Testing

### Installation
- [ ] Extension builds successfully (`npm run build:extension`)
- [ ] Extension loads in Chrome without errors
- [ ] Extension icon appears in Chrome toolbar
- [ ] Extension popup opens when clicking icon

### Authentication
- [ ] Google Sign-In button appears when not authenticated
- [ ] Sign-in with Google works successfully
- [ ] User profile displays after sign-in
- [ ] Sign-out works correctly
- [ ] Auth state persists across browser sessions

### Master CV Management
- [ ] Can paste Master CV text
- [ ] Can upload CV file (TXT format)
- [ ] Master CV saves to local storage
- [ ] Master CV syncs to Firestore
- [ ] Can retrieve Master CV from Firestore
- [ ] Master CV persists after page refresh

### API Key Settings
- [ ] Can select free model provider
- [ ] Can select OpenAI provider
- [ ] Can select Gemini provider
- [ ] Can enter API key for selected provider
- [ ] Settings save to local storage
- [ ] Settings persist after page refresh

### Job Description Extraction
- [ ] Navigate to LinkedIn job posting
- [ ] Click extension icon
- [ ] Job description extracts correctly
- [ ] Job title and company extract correctly
- [ ] Test with Naukri job posting
- [ ] Test with generic job board (fallback extraction)
- [ ] Extracted JD displays in extension popup

### Resume Analysis
- [ ] Master CV is present before analysis
- [ ] Job description is present before analysis
- [ ] Click "Analyze Resume" button
- [ ] Loading state displays during analysis
- [ ] Match score displays (0-100%)
- [ ] Keyword gaps list displays
- [ ] Tailored resume generates
- [ ] Suggestions list displays
- [ ] Analysis works with free model
- [ ] Analysis works with OpenAI (if API key provided)
- [ ] Analysis works with Gemini (if API key provided)

### Resume Editing & Download
- [ ] Can edit tailored resume text
- [ ] Changes persist in text area
- [ ] "Download PDF" button works
- [ ] PDF downloads with correct content
- [ ] PDF is properly formatted

### Error Handling
- [ ] Error message displays if JD extraction fails
- [ ] Error message displays if Master CV missing
- [ ] Error message displays if API call fails
- [ ] Error message displays if authentication fails
- [ ] Graceful handling of network errors

## Backend API Testing

### Health Check
- [ ] `GET /health` returns 200
- [ ] Response contains status and service name

### Analyze Endpoint
- [ ] `POST /api/analyze` with valid request returns 200
- [ ] Response contains match_score, keyword_gaps, tailored_resume, suggestions
- [ ] Works with free model provider
- [ ] Works with OpenAI provider (if API key provided)
- [ ] Works with Gemini provider (if API key provided)
- [ ] Returns 400 if master_cv missing and not in Firestore
- [ ] Returns 400 if invalid provider
- [ ] Returns 500 on LLM API errors

### Save CV Endpoint
- [ ] `POST /api/save-cv` saves to Firestore
- [ ] Returns success message
- [ ] Returns 500 on Firestore errors

### Get CV Endpoint
- [ ] `GET /api/cv/{user_id}` retrieves from Firestore
- [ ] Returns master_cv if exists
- [ ] Returns null if not found
- [ ] Returns 500 on Firestore errors

### CORS
- [ ] API accepts requests from Chrome Extension origin
- [ ] CORS headers are present in responses

## Integration Testing

### End-to-End Flow
- [ ] Sign in to extension
- [ ] Upload Master CV
- [ ] Navigate to job posting
- [ ] Extract job description
- [ ] Analyze resume
- [ ] Review results
- [ ] Edit tailored resume
- [ ] Download PDF

### Data Synchronization
- [ ] Master CV syncs between local storage and Firestore
- [ ] Changes in extension reflect in Firestore
- [ ] Changes in Firestore reflect in extension

### Cross-Device Testing
- [ ] Sign in on Device A
- [ ] Upload Master CV on Device A
- [ ] Sign in on Device B
- [ ] Master CV loads on Device B

## Performance Testing

### Extension
- [ ] Extension loads in < 2 seconds
- [ ] JD extraction completes in < 1 second
- [ ] UI is responsive during operations

### Backend
- [ ] Health check responds in < 100ms
- [ ] Analysis completes in < 30 seconds (depends on LLM)
- [ ] Lambda cold start < 5 seconds
- [ ] Lambda warm start < 1 second

## Security Testing

### Authentication
- [ ] Unauthenticated users cannot access protected features
- [ ] Firebase auth tokens are validated
- [ ] API keys are stored securely (local storage)

### Data Privacy
- [ ] Master CV is only accessible by owner
- [ ] User IDs are validated
- [ ] No sensitive data in logs

## Browser Compatibility

- [ ] Works in Chrome (latest)
- [ ] Works in Edge (Chromium-based)
- [ ] Extension popup displays correctly
- [ ] Content scripts inject correctly

## AWS Deployment Testing

### Lambda Function
- [ ] Function deploys successfully
- [ ] Function executes without errors
- [ ] Environment variables are set correctly
- [ ] Logs appear in CloudWatch

### API Gateway
- [ ] API Gateway endpoint is accessible
- [ ] All endpoints work through API Gateway
- [ ] CORS is configured correctly
- [ ] API Gateway logs are generated

### Cost Monitoring
- [ ] Billing alerts are configured
- [ ] Usage stays within free tier limits
- [ ] CloudWatch logs are within free tier

## Test Job Descriptions

Create test job descriptions for validation:

1. **Software Engineer (Python)**
   - Skills: Python, Django, PostgreSQL, Docker
   - Experience: 3+ years
   - Education: CS degree

2. **Data Scientist**
   - Skills: Python, Machine Learning, SQL, TensorFlow
   - Experience: 2+ years
   - Education: Statistics/CS degree

3. **Full Stack Developer**
   - Skills: React, Node.js, MongoDB, AWS
   - Experience: 4+ years
   - Education: CS degree or equivalent

## Known Issues & Limitations

- [ ] Document any known issues
- [ ] Document free tier limitations
- [ ] Document rate limits for free models

## Test Results Template

```
Test Date: [Date]
Tester: [Name]
Environment: [Local/Staging/Production]

Extension Tests: [X/Y passed]
Backend Tests: [X/Y passed]
Integration Tests: [X/Y passed]
Performance Tests: [X/Y passed]
Security Tests: [X/Y passed]

Issues Found:
1. [Issue description]
2. [Issue description]

Notes:
[Additional notes]
```

