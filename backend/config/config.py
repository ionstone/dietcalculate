import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Database
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'sqlite:///nutrition_tracker.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # API Keys
    EDAMAM_APP_ID = os.getenv('EDAMAM_APP_ID', '')
    EDAMAM_APP_KEY = os.getenv('EDAMAM_APP_KEY', '')
    
    # USDA API (Free - no key required)
    USDA_API_BASE_URL = 'https://api.nal.usda.gov/fdc/v1'
    
    # App settings
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = os.getenv('DEBUG', 'True').lower() == 'true'
    
    # CORS settings for React frontend
    CORS_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000']