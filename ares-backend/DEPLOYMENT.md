# Deployment Guide - AWS Lambda + API Gateway

This guide covers deploying the Ares Resume Co-pilot backend to AWS Lambda using the free tier.

## Prerequisites

1. AWS Account (free tier eligible)
2. AWS CLI installed and configured
3. (Optional) AWS SAM CLI for easier deployment
4. Firebase service account key JSON file

## Step 1: Prepare Firebase Credentials

1. Download your Firebase service account key from Firebase Console
2. Convert to base64 for Lambda environment variable:
   ```bash
   # On Linux/Mac
   base64 -i serviceAccountKey.json
   
   # On Windows (PowerShell)
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("serviceAccountKey.json"))
   ```
3. Save the base64 string - you'll need it for deployment

## Step 2: Deploy with AWS SAM (Recommended)

### Install AWS SAM CLI

Follow instructions at: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html

### Deploy

1. Build the application:
   ```bash
   cd ares-backend
   sam build
   ```

2. Deploy (guided mode):
   ```bash
   sam deploy --guided
   ```

3. Provide parameters:
   - Stack Name: `ares-resume-co-pilot`
   - AWS Region: `us-east-1` (or your preferred region)
   - FirebaseProjectId: Your Firebase project ID
   - FirebaseCredentials: Base64 encoded service account JSON
   - Confirm changes: Yes
   - Allow SAM CLI IAM role creation: Yes
   - Disable rollback: No
   - Save arguments to configuration file: Yes

4. After deployment, note the API endpoint URL from the output:
   ```
   Outputs:
   AresResumeApi = https://xxxxx.execute-api.us-east-1.amazonaws.com/prod/
   ```

5. Update your extension's `.env` file with this URL:
   ```
   VITE_BACKEND_URL=https://xxxxx.execute-api.us-east-1.amazonaws.com/prod
   ```

## Step 3: Deploy with Serverless Framework (Alternative)

### Install Serverless Framework

```bash
npm install -g serverless
npm install --save-dev serverless-python-requirements
```

### Configure

1. Set environment variables:
   ```bash
   export FIREBASE_PROJECT_ID=your-project-id
   export FIREBASE_CREDENTIALS=base64-encoded-json
   ```

2. Deploy:
   ```bash
   cd ares-backend
   serverless deploy
   ```

3. Note the endpoint URL from output and update extension `.env`

## Step 4: Manual Deployment (Alternative)

### Package the Application

1. Install dependencies:
   ```bash
   cd ares-backend
   pip install -r requirements.txt -t .
   ```

2. Create deployment package:
   ```bash
   zip -r function.zip . -x "*.git*" -x "*.env*" -x "*__pycache__*" -x "*.pyc"
   ```

### Create Lambda Function

1. Go to AWS Lambda Console
2. Click "Create function"
3. Choose "Author from scratch"
4. Configure:
   - Function name: `ares-resume-co-pilot`
   - Runtime: Python 3.11
   - Architecture: x86_64
5. Click "Create function"

### Upload Code

1. In Lambda function, go to "Code" tab
2. Click "Upload from" → ".zip file"
3. Upload `function.zip`

### Configure Handler

1. Go to "Configuration" → "General configuration"
2. Edit:
   - Handler: `app.lambda_handler.handler`
   - Memory: 512 MB
   - Timeout: 30 seconds

### Set Environment Variables

1. Go to "Configuration" → "Environment variables"
2. Add:
   - `FIREBASE_PROJECT_ID`: Your Firebase project ID
   - `FIREBASE_CREDENTIALS`: Base64 encoded service account JSON
   - `APP_ID`: `ares-resume-co-pilot`
   - `CORS_ORIGINS`: `*`

### Create API Gateway

1. Go to API Gateway Console
2. Click "Create API" → "REST API" → "Build"
3. Configure:
   - Protocol: REST
   - Create new API: New API
   - API name: `ares-resume-co-pilot`
4. Click "Create API"

### Create Resource and Method

1. Click "Actions" → "Create Resource"
2. Resource name: `{proxy+}`
3. Enable "Configure as proxy resource"
4. Click "Create Resource"

5. With `{proxy+}` selected, click "Actions" → "Create Method" → "ANY"
6. Integration type: Lambda Function
7. Lambda Function: `ares-resume-co-pilot`
8. Enable "Use Lambda Proxy integration"
9. Click "Save" and confirm

### Deploy API

1. Click "Actions" → "Deploy API"
2. Deployment stage: `prod` (or create new)
3. Click "Deploy"
4. Note the "Invoke URL"

### Enable CORS

1. Select `{proxy+}` resource
2. Click "Actions" → "Enable CORS"
3. Accept default settings
4. Click "Enable CORS and replace existing CORS headers"

## Step 5: Test Deployment

1. Test health endpoint:
   ```bash
   curl https://your-api-url.execute-api.us-east-1.amazonaws.com/prod/health
   ```

2. Expected response:
   ```json
   {"status":"healthy","service":"ares-resume-co-pilot"}
   ```

## Step 6: Monitor and Set Alerts

### CloudWatch Logs

1. Go to CloudWatch → Logs → Log groups
2. Find `/aws/lambda/ares-resume-co-pilot`
3. Monitor for errors

### Billing Alerts

1. Go to AWS Billing Console
2. Create billing alarm at $0.01 threshold
3. Set up email notifications

## Troubleshooting

### Lambda Timeout

- Increase timeout in Lambda configuration
- Check CloudWatch logs for errors
- Verify Firebase credentials are correct

### CORS Errors

- Ensure CORS is enabled in API Gateway
- Check `CORS_ORIGINS` environment variable
- Verify extension origin is allowed

### Firebase Connection Issues

- Verify base64 encoded credentials are correct
- Check Firebase project ID matches
- Ensure Firestore is enabled in Firebase Console

## Cost Monitoring

The free tier includes:
- 1M Lambda requests/month
- 400K GB-seconds compute/month
- 1M API Gateway requests/month
- 5 GB CloudWatch Logs ingestion/month

Monitor usage in AWS Cost Explorer to stay within free tier limits.

