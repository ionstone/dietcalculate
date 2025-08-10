from flask import Blueprint, request, jsonify
from datetime import datetime, date
from models.food import db, Food, FoodEntry
from services.nutrition_api import NutritionAPIService

api_bp = Blueprint('api', __name__)
nutrition_service = NutritionAPIService()

@api_bp.route('/search-foods')
def search_foods():
    """Search for foods using nutrition APIs"""
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({'error': 'Query parameter is required'}), 400
    
    limit = min(int(request.args.get('limit', 10)), 20)  # Max 20 results
    
    try:
        foods = nutrition_service.search_foods(query, limit)
        return jsonify({'foods': foods})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/add-food', methods=['POST'])
def add_food():
    """Add a food entry to daily log"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['food_name', 'quantity_grams', 'calories_per_100g', 
                          'protein_per_100g', 'carbs_per_100g', 'fat_per_100g']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Calculate nutrition for the quantity
        quantity = float(data['quantity_grams'])
        multiplier = quantity / 100
        
        # Create food entry
        entry = FoodEntry(
            date=datetime.strptime(data.get('date', date.today().isoformat()), '%Y-%m-%d').date(),
            food_name=data['food_name'],
            brand=data.get('brand', ''),
            quantity_grams=quantity,
            calories=data['calories_per_100g'] * multiplier,
            protein=data['protein_per_100g'] * multiplier,
            carbs=data['carbs_per_100g'] * multiplier,
            fat=data['fat_per_100g'] * multiplier,
            fiber=data.get('fiber_per_100g', 0) * multiplier,
            sugar=data.get('sugar_per_100g', 0) * multiplier,
            sodium=data.get('sodium_per_100g', 0) * multiplier,
            meal_type=data.get('meal_type', 'other')
        )
        
        db.session.add(entry)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'entry': entry.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@api_bp.route('/daily-summary')
def daily_summary():
    """Get daily nutrition summary"""
    target_date = request.args.get('date', date.today().isoformat())
    
    try:
        target_date_obj = datetime.strptime(target_date, '%Y-%m-%d').date()
        
        # Get all entries for the date
        entries = FoodEntry.query.filter_by(date=target_date_obj).order_by(FoodEntry.created_at).all()
        
        # Calculate totals
        totals = {
            'calories': 0,
            'protein': 0,
            'carbs': 0,
            'fat': 0,
            'fiber': 0,
            'sugar': 0,
            'sodium': 0
        }
        
        entries_data = []
        for entry in entries:
            entries_data.append(entry.to_dict())
            totals['calories'] += entry.calories
            totals['protein'] += entry.protein
            totals['carbs'] += entry.carbs
            totals['fat'] += entry.fat
            totals['fiber'] += entry.fiber
            totals['sugar'] += entry.sugar
            totals['sodium'] += entry.sodium
        
        # Round totals
        for key in totals:
            totals[key] = round(totals[key], 1)
        
        return jsonify({
            'date': target_date,
            'entries': entries_data,
            'totals': totals
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/delete-entry/<int:entry_id>', methods=['DELETE'])
def delete_entry(entry_id):
    """Delete a food entry"""
    try:
        entry = FoodEntry.query.get_or_404(entry_id)
        db.session.delete(entry)
        db.session.commit()
        
        return jsonify({'success': True})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@api_bp.route('/meal-breakdown')
def meal_breakdown():
    """Get nutrition breakdown by meal type"""
    target_date = request.args.get('date', date.today().isoformat())
    
    try:
        target_date_obj = datetime.strptime(target_date, '%Y-%m-%d').date()
        
        entries = FoodEntry.query.filter_by(date=target_date_obj).all()
        
        meal_breakdown = {}
        for entry in entries:
            meal_type = entry.meal_type
            if meal_type not in meal_breakdown:
                meal_breakdown[meal_type] = {
                    'calories': 0,
                    'protein': 0,
                    'carbs': 0,
                    'fat': 0,
                    'entries': []
                }
            
            meal_breakdown[meal_type]['calories'] += entry.calories
            meal_breakdown[meal_type]['protein'] += entry.protein
            meal_breakdown[meal_type]['carbs'] += entry.carbs
            meal_breakdown[meal_type]['fat'] += entry.fat
            meal_breakdown[meal_type]['entries'].append(entry.to_dict())
        
        # Round values
        for meal in meal_breakdown.values():
            for key in ['calories', 'protein', 'carbs', 'fat']:
                meal[key] = round(meal[key], 1)
        
        return jsonify({
            'date': target_date,
            'meal_breakdown': meal_breakdown
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Nutrition Tracker API is running'
    })