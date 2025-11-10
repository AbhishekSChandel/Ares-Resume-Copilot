"""
Lambda handler for AWS Lambda deployment
"""
from app.main import handler

# This is the entry point for AWS Lambda
# The handler is created in app/main.py using Mangum
# AWS Lambda will call this handler function

