from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Food(db.Model):
    __tablename__ = 'foods'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False, index=True)
    brand = db.Column(db.String(100), nullable=True)
    
    # Nutrition per 100g
    calories_per_100g = db.Column(db.Float, nullable=False)
    protein_per_100g = db.Column(db.Float, nullable=False, default=0)
    carbs_per_100g = db.Column(db.Float, nullable=False, default=0)
    fat_per_100g = db.Column(db.Float, nullable=False, default=0)
    fiber_per_100g = db.Column(db.Float, default=0)
    sugar_per_100g = db.Column(db.Float, default=0)
    sodium_per_100g = db.Column(db.Float, default=0)
    
    # Source and metadata
    source = db.Column(db.String(50), default='local')  # 'local', 'usda', 'edamam'
    external_id = db.Column(db.String(100), nullable=True)
    food_category = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'brand': self.brand,
            'calories_per_100g': self.calories_per_100g,
            'protein_per_100g': self.protein_per_100g,
            'carbs_per_100g': self.carbs_per_100g,
            'fat_per_100g': self.fat_per_100g,
            'fiber_per_100g': self.fiber_per_100g,
            'sugar_per_100g': self.sugar_per_100g,
            'sodium_per_100g': self.sodium_per_100g,
            'source': self.source,
            'food_category': self.food_category
        }

class FoodEntry(db.Model):
    __tablename__ = 'food_entries'
    
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False, index=True)
    food_name = db.Column(db.String(200), nullable=False)
    brand = db.Column(db.String(100), nullable=True)
    quantity_grams = db.Column(db.Float, nullable=False)
    
    # Calculated nutrition for this entry
    calories = db.Column(db.Float, nullable=False)
    protein = db.Column(db.Float, nullable=False)
    carbs = db.Column(db.Float, nullable=False)
    fat = db.Column(db.Float, nullable=False)
    fiber = db.Column(db.Float, default=0)
    sugar = db.Column(db.Float, default=0)
    sodium = db.Column(db.Float, default=0)
    
    # Meal type (optional)
    meal_type = db.Column(db.String(20), default='other')  # breakfast, lunch, dinner, snack, other
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat(),
            'food_name': self.food_name,
            'brand': self.brand,
            'quantity_grams': self.quantity_grams,
            'calories': self.calories,
            'protein': self.protein,
            'carbs': self.carbs,
            'fat': self.fat,
            'fiber': self.fiber,
            'sugar': self.sugar,
            'sodium': self.sodium,
            'meal_type': self.meal_type,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }