#!/usr/bin/env python3
"""
Nutrition Tracker API
A Flask backend for tracking daily nutrition with support for Indian and Western foods
"""

import sys
import os

# Add the backend directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app

app = create_app()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)