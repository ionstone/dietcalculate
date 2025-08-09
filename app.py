from flask import Flask, render_template, request, jsonify
import sqlite3
import json
from datetime import datetime, date

app = Flask(__name__)

# Initialize SQLite database
def init_db():
    conn = sqlite3.connect('nutrition.db')
    cursor = conn.cursor()
    
    # Create foods table with nutritional information
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS foods (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            calories_per_100g REAL NOT NULL,
            protein_per_100g REAL NOT NULL,
            carbs_per_100g REAL NOT NULL,
            fat_per_100g REAL NOT NULL,
            fiber_per_100g REAL DEFAULT 0,
            sugar_per_100g REAL DEFAULT 0
        )
    ''')
    
    # Create daily_logs table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS daily_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            food_name TEXT NOT NULL,
            quantity REAL NOT NULL,
            calories REAL NOT NULL,
            protein REAL NOT NULL,
            carbs REAL NOT NULL,
            fat REAL NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Insert sample foods if table is empty
    cursor.execute('SELECT COUNT(*) FROM foods')
    if cursor.fetchone()[0] == 0:
        sample_foods = [
            ('Chicken Breast', 165, 31, 0, 3.6, 0, 0),
            ('Brown Rice', 123, 2.6, 23, 0.9, 1.8, 0.4),
            ('Apple', 52, 0.3, 14, 0.2, 2.4, 10.4),
            ('Banana', 89, 1.1, 23, 0.3, 2.6, 12.2),
            ('Salmon', 208, 25, 0, 12, 0, 0),
            ('Broccoli', 34, 2.8, 7, 0.4, 2.6, 1.5),
            ('White Rice', 130, 2.7, 28, 0.3, 0.4, 0.1),
            ('Egg', 155, 13, 1.1, 11, 0, 1.1),
            ('Avocado', 160, 2, 9, 15, 7, 0.7),
            ('Oats', 389, 17, 66, 7, 11, 0.7),
            ('Greek Yogurt', 59, 10, 3.6, 0.4, 0, 3.6),
            ('Almonds', 579, 21, 22, 50, 12, 4.4),
            ('Sweet Potato', 86, 1.6, 20, 0.1, 3, 4.2),
            ('Spinach', 23, 2.9, 3.6, 0.4, 2.2, 0.4),
            ('Tuna', 144, 30, 0, 0.6, 0, 0),
            ('Whole Wheat Bread', 247, 13, 41, 4.2, 7, 6),
            ('Milk (2%)', 50, 3.3, 4.8, 2, 0, 4.8),
            ('Peanut Butter', 588, 25, 20, 50, 8, 9),
            ('Olive Oil', 884, 0, 0, 100, 0, 0),
            ('Quinoa', 368, 14, 64, 6, 7, 0)
        ]
        
        cursor.executemany('''
            INSERT INTO foods (name, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g, sugar_per_100g)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', sample_foods)
    
    conn.commit()
    conn.close()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/search_foods')
def search_foods():
    query = request.args.get('q', '').lower()
    
    conn = sqlite3.connect('nutrition.db')
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT name, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g, sugar_per_100g
        FROM foods 
        WHERE LOWER(name) LIKE ?
        ORDER BY name
    ''', (f'%{query}%',))
    
    foods = []
    for row in cursor.fetchall():
        foods.append({
            'name': row[0],
            'calories_per_100g': row[1],
            'protein_per_100g': row[2],
            'carbs_per_100g': row[3],
            'fat_per_100g': row[4],
            'fiber_per_100g': row[5],
            'sugar_per_100g': row[6]
        })
    
    conn.close()
    return jsonify(foods)

@app.route('/add_food', methods=['POST'])
def add_food():
    data = request.json
    food_name = data['food_name']
    quantity = float(data['quantity'])  # in grams
    today = date.today().isoformat()
    
    # Get food nutrition info
    conn = sqlite3.connect('nutrition.db')
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g
        FROM foods WHERE name = ?
    ''', (food_name,))
    
    food_data = cursor.fetchone()
    if not food_data:
        return jsonify({'error': 'Food not found'}), 404
    
    # Calculate nutrition for the quantity
    multiplier = quantity / 100
    calories = food_data[0] * multiplier
    protein = food_data[1] * multiplier
    carbs = food_data[2] * multiplier
    fat = food_data[3] * multiplier
    
    # Add to daily log
    cursor.execute('''
        INSERT INTO daily_logs (date, food_name, quantity, calories, protein, carbs, fat)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (today, food_name, quantity, calories, protein, carbs, fat))
    
    conn.commit()
    conn.close()
    
    return jsonify({
        'success': True,
        'calories': round(calories, 1),
        'protein': round(protein, 1),
        'carbs': round(carbs, 1),
        'fat': round(fat, 1)
    })

@app.route('/daily_summary')
def daily_summary():
    target_date = request.args.get('date', date.today().isoformat())
    
    conn = sqlite3.connect('nutrition.db')
    cursor = conn.cursor()
    
    # Get all foods logged today
    cursor.execute('''
        SELECT food_name, quantity, calories, protein, carbs, fat, timestamp
        FROM daily_logs 
        WHERE date = ?
        ORDER BY timestamp
    ''', (target_date,))
    
    foods_logged = []
    total_calories = 0
    total_protein = 0
    total_carbs = 0
    total_fat = 0
    
    for row in cursor.fetchall():
        food_entry = {
            'food_name': row[0],
            'quantity': row[1],
            'calories': round(row[2], 1),
            'protein': round(row[3], 1),
            'carbs': round(row[4], 1),
            'fat': round(row[5], 1),
            'timestamp': row[6]
        }
        foods_logged.append(food_entry)
        
        total_calories += row[2]
        total_protein += row[3]
        total_carbs += row[4]
        total_fat += row[5]
    
    conn.close()
    
    return jsonify({
        'date': target_date,
        'foods_logged': foods_logged,
        'totals': {
            'calories': round(total_calories, 1),
            'protein': round(total_protein, 1),
            'carbs': round(total_carbs, 1),
            'fat': round(total_fat, 1)
        }
    })

@app.route('/delete_entry', methods=['POST'])
def delete_entry():
    data = request.json
    entry_id = data.get('id')
    
    conn = sqlite3.connect('nutrition.db')
    cursor = conn.cursor()
    cursor.execute('DELETE FROM daily_logs WHERE id = ?', (entry_id,))
    conn.commit()
    conn.close()
    
    return jsonify({'success': True})

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)