# Ares Resume Co-pilot - Backend API

FastAPI backend for AI-powered resume analysis and tailoring.

## Features

- **Resume Analysis**: Analyze resumes against job descriptions using AI
- **Multiple LLM Providers**: Support for OpenAI, Google Gemini, and free models
- **Master CV Storage**: Store and retrieve master CVs using Firebase Firestore
- **Serverless Deployment**: Deploy to AWS Lambda with API Gateway
- **Structured Output**: JSON schema-enforced responses from LLM

## Setup

### Prerequisites

- Python 3.11+
- Firebase project with Firestore enabled
- AWS account (for deployment)
- (Optional) API keys for OpenAI/Gemini

### Local Development

1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Create a `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Configure Firebase:
   - Download your Firebase service account key JSON file
   - Place it in the project root as `serviceAccountKey.json`
   - Or set `FIREBASE_CREDENTIALS` environment variable with base64 encoded JSON

5. Run the development server:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

6. Access API documentation:
   - Swagger UI: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

## API Endpoints

### POST `/api/analyze`
Analyze resume against job description.

**Request Body:**
```json
{
  "jd_text": "Job description text...",
  "master_cv": "Master CV text...",
  "user_id": "firebase-user-id",
  "api_key": "optional-api-key",
  "model_provider": "openai|gemini|free"
}
```

**Response:**
```json
{
  "match_score": 85,
  "keyword_gaps": ["Python", "Docker"],
  "tailored_resume": "Tailored resume text...",
  "suggestions": ["Add Python experience", "Mention Docker skills"]
}
```

### POST `/api/save-cv`
Save Master CV to Firestore.

**Request Body:**
```json
{
  "user_id": "firebase-user-id",
  "master_cv": "Master CV text..."
}
```

### GET `/api/cv/{user_id}`
Retrieve Master CV from Firestore.

## Deployment to AWS Lambda

### Option 1: AWS SAM

1. Install AWS SAM CLI:
   ```bash
   # Follow instructions at https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html
   ```

2. Build and deploy:
   ```bash
   sam build
   sam deploy --guided
   ```

3. Provide parameters:
   - Firebase Project ID
   - Firebase Credentials (base64 encoded JSON)

### Option 2: Serverless Framework

1. Install Serverless Framework:
   ```bash
   npm install -g serverless
   npm install --save-dev serverless-python-requirements
   ```

2. Configure environment variables in `serverless.yml` or use `.env`

3. Deploy:
   ```bash
   serverless deploy
   ```

### Option 3: Manual AWS Console

1. Package the application:
   ```bash
   pip install -r requirements.txt -t .
   zip -r function.zip .
   ```

2. Create Lambda function in AWS Console:
   - Runtime: Python 3.11
   - Handler: `app.lambda_handler.handler`
   - Memory: 512 MB
   - Timeout: 30 seconds

3. Create API Gateway REST API and connect to Lambda

4. Set environment variables in Lambda configuration

## Environment Variables

- `FIREBASE_PROJECT_ID`: Firebase project ID
- `FIREBASE_CREDENTIALS`: Base64 encoded Firebase service account JSON (for Lambda)
- `FIREBASE_CREDENTIALS_PATH`: Path to Firebase service account JSON file (for local)
- `APP_ID`: Application ID (default: ares-resume-co-pilot)
- `OPENAI_API_KEY`: OpenAI API key (optional)
- `GEMINI_API_KEY`: Google Gemini API key (optional)
- `HUGGINGFACE_API_KEY`: Hugging Face API key (optional, for free model)

## Project Structure

```
ares-backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app
│   ├── lambda_handler.py    # Lambda entry point
│   ├── models/              # Pydantic models
│   ├── routes/              # API routes
│   ├── services/            # Business logic
│   └── utils/               # Utilities
├── requirements.txt
├── Dockerfile
├── template.yaml            # AWS SAM template
└── serverless.yml           # Serverless Framework config
```

## Technologies

- FastAPI
- Mangum (ASGI adapter for Lambda)
- Firebase Admin SDK
- OpenAI API
- Google Gemini API
- Hugging Face Inference API
- Pydantic
- AWS Lambda
- API Gateway

## License

MIT

