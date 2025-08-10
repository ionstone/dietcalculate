# 🍎 Nutrition Tracker

A modern, full-stack nutrition tracking application that helps you monitor your daily food intake and nutrition goals. Built with **React** frontend and **Flask** backend, featuring support for both **Indian and Western foods**.

## ✨ Features

### 🔍 Smart Food Search
- **Multi-API Integration**: USDA Food Data Central + Edamam APIs
- **Indian Food Database**: Built-in database with popular Indian foods (roti, dal, paneer, idli, dosa, etc.)
- **Real-time Search**: Autocomplete with debounced search
- **Comprehensive Data**: 400,000+ foods with detailed nutrition information

### 📊 Nutrition Tracking
- **Daily Calorie Tracking**: Visual calorie counter with progress display
- **Macronutrient Breakdown**: Protein, carbs, and fat with percentages
- **Micronutrients**: Fiber, sugar, sodium tracking
- **Visual Analytics**: Interactive charts and progress bars

### 🍽️ Meal Management
- **Meal Categories**: Breakfast, lunch, dinner, snacks
- **Portion Control**: Flexible serving sizes in grams
- **Quick Logging**: Easy food entry with portion calculator
- **History Tracking**: View nutrition data for any date

### 🎨 Modern UI/UX
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Intuitive Interface**: Clean, modern design with smooth animations
- **Keyboard Navigation**: Full keyboard support for accessibility
- **Real-time Updates**: Instant nutrition calculations

## 🏗️ Architecture

```
nutrition-tracker/
├── backend/                 # Flask API Server
│   ├── app/                # Flask application
│   │   ├── __init__.py     # App factory
│   │   └── routes.py       # API endpoints
│   ├── models/             # Database models
│   │   └── food.py         # Food & FoodEntry models
│   ├── services/           # Business logic
│   │   └── nutrition_api.py # External API integration
│   ├── config/             # Configuration
│   │   └── config.py       # App settings
│   ├── requirements.txt    # Python dependencies
│   └── app.py             # Entry point
│
├── frontend/               # React Application
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── FoodSearch.js
│   │   │   ├── AddFoodModal.js
│   │   │   └── NutritionSummary.js
│   │   ├── services/       # API client
│   │   │   └── api.js
│   │   ├── App.js         # Main component
│   │   └── index.js       # Entry point
│   ├── public/
│   │   └── index.html
│   └── package.json       # Node dependencies
│
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** (for backend)
- **Node.js 16+** (for frontend)
- **Git** (for cloning)

### 1. Clone Repository
```bash
git clone <repository-url>
cd nutrition-tracker
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Optional: Copy environment file for API keys
cp .env.example .env
# Edit .env with your API keys (optional - app works without them)

# Run the Flask server
python app.py
```

The backend will start on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will start on `http://localhost:3000`

### 4. Access the Application
Open your browser and navigate to `http://localhost:3000`

## 🔧 Configuration

### Environment Variables (Optional)

Create a `.env` file in the `backend/` directory:

```env
# Optional: Edamam API for enhanced food search
EDAMAM_APP_ID=your_edamam_app_id_here
EDAMAM_APP_KEY=your_edamam_app_key_here

# Database (defaults to SQLite)
DATABASE_URL=sqlite:///nutrition_tracker.db

# App settings
SECRET_KEY=your-secret-key-here
DEBUG=True
```

**Note**: The app works perfectly without API keys using the free USDA API and built-in Indian food database.

### Getting API Keys (Optional)

1. **Edamam API** (Free): 
   - Visit https://developer.edamam.com/
   - Sign up for a free account
   - Create a "Food Database API" application
   - Copy your App ID and App Key

## 📱 Usage

### Adding Foods
1. **Search**: Type food name (e.g., "chicken breast", "roti", "apple")
2. **Select**: Click on a food from search results
3. **Customize**: Set quantity in grams and meal type
4. **Add**: Click "Add to Day" to log the food

### Viewing Nutrition
- **Daily Summary**: See total calories, protein, carbs, fat
- **Macro Breakdown**: Visual percentage breakdown of macronutrients
- **Meal Groups**: Foods organized by breakfast, lunch, dinner, snacks
- **History**: Change date to view previous days

### Managing Entries
- **Edit**: Click the trash icon to delete entries
- **Date Navigation**: Use date picker to view different days
- **Real-time Updates**: Nutrition totals update instantly

## 🌍 Food Database

### Indian Foods Included
- **Grains**: Basmati rice, roti, chapati
- **Legumes**: Dal, rajma, chickpeas
- **Dairy**: Paneer, curd
- **South Indian**: Idli, dosa, sambar
- **Vegetables**: Common Indian preparations

### Western Foods
- Comprehensive database via USDA API
- 400,000+ foods including:
  - Fruits, vegetables, meats
  - Processed foods, snacks
  - Restaurant items
  - Branded products

## 🔌 API Endpoints

### Backend API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/search-foods` | Search for foods |
| POST | `/api/add-food` | Add food entry |
| GET | `/api/daily-summary` | Get daily nutrition |
| DELETE | `/api/delete-entry/<id>` | Delete food entry |
| GET | `/api/meal-breakdown` | Get meal breakdown |
| GET | `/api/health` | Health check |

### Example API Usage

```javascript
// Search for foods
const response = await fetch('/api/search-foods?q=chicken&limit=5');
const data = await response.json();

// Add food entry
await fetch('/api/add-food', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    food_name: 'Chicken Breast',
    quantity_grams: 150,
    calories_per_100g: 165,
    protein_per_100g: 31,
    carbs_per_100g: 0,
    fat_per_100g: 3.6,
    meal_type: 'lunch'
  })
});
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
python -m pytest tests/
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📦 Deployment

### Backend (Flask)
- Deploy to Heroku, DigitalOcean, or AWS
- Use environment variables for configuration
- Consider PostgreSQL for production database

### Frontend (React)
- Build with `npm run build`
- Deploy to Netlify, Vercel, or serve statically
- Update API URL in environment variables

### Docker (Optional)
```bash
# Build and run with Docker Compose
docker-compose up --build
```

## 🛠️ Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
python app.py  # Auto-reloads on changes
```

### Frontend Development
```bash
cd frontend
npm start  # Hot reloading enabled
```

### Database Schema

```sql
-- Foods table (nutrition data)
CREATE TABLE foods (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT,
    calories_per_100g REAL NOT NULL,
    protein_per_100g REAL NOT NULL,
    carbs_per_100g REAL NOT NULL,
    fat_per_100g REAL NOT NULL,
    fiber_per_100g REAL DEFAULT 0,
    sugar_per_100g REAL DEFAULT 0,
    sodium_per_100g REAL DEFAULT 0,
    source TEXT DEFAULT 'local',
    external_id TEXT,
    food_category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Food entries table (user logs)
CREATE TABLE food_entries (
    id INTEGER PRIMARY KEY,
    date DATE NOT NULL,
    food_name TEXT NOT NULL,
    brand TEXT,
    quantity_grams REAL NOT NULL,
    calories REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL,
    fiber REAL DEFAULT 0,
    sugar REAL DEFAULT 0,
    sodium REAL DEFAULT 0,
    meal_type TEXT DEFAULT 'other',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **USDA Food Data Central** for comprehensive nutrition data
- **Edamam** for enhanced food search capabilities
- **React** and **Flask** communities for excellent frameworks
- **Lucide React** for beautiful icons

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](../../issues) page
2. Create a new issue with detailed description
3. Include steps to reproduce any bugs

---

**Happy Nutrition Tracking! 🥗✨**