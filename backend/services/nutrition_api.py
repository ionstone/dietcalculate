import requests
import json
from typing import List, Dict, Optional
from config.config import Config

class NutritionAPIService:
    def __init__(self):
        self.usda_base_url = Config.USDA_API_BASE_URL
        self.edamam_app_id = Config.EDAMAM_APP_ID
        self.edamam_app_key = Config.EDAMAM_APP_KEY
        
    def search_foods(self, query: str, limit: int = 10) -> List[Dict]:
        """
        Search for foods using multiple APIs
        Returns standardized nutrition data for both Indian and Western foods
        """
        results = []
        
        # Try USDA API first (free, good coverage)
        usda_results = self._search_usda(query, limit//2)
        results.extend(usda_results)
        
        # Try Edamam API if configured (better for Indian foods)
        if self.edamam_app_id and self.edamam_app_key:
            edamam_results = self._search_edamam(query, limit//2)
            results.extend(edamam_results)
        
        # Add local Indian foods if query matches
        indian_foods = self._get_indian_foods(query)
        results.extend(indian_foods)
        
        # Remove duplicates and limit results
        seen = set()
        unique_results = []
        for food in results:
            food_key = f"{food['name'].lower()}_{food.get('brand', '').lower()}"
            if food_key not in seen and len(unique_results) < limit:
                seen.add(food_key)
                unique_results.append(food)
        
        return unique_results[:limit]
    
    def _search_usda(self, query: str, limit: int) -> List[Dict]:
        """Search USDA Food Data Central API"""
        try:
            url = f"{self.usda_base_url}/foods/search"
            params = {
                'query': query,
                'pageSize': limit,
                'dataType': ['Foundation', 'SR Legacy'],
                'sortBy': 'dataType.keyword',
                'sortOrder': 'asc'
            }
            
            response = requests.get(url, params=params, timeout=5)
            if response.status_code != 200:
                return []
            
            data = response.json()
            foods = data.get('foods', [])
            
            results = []
            for food in foods:
                nutrition_data = self._parse_usda_nutrition(food)
                if nutrition_data:
                    results.append(nutrition_data)
            
            return results
            
        except Exception as e:
            print(f"USDA API error: {e}")
            return []
    
    def _search_edamam(self, query: str, limit: int) -> List[Dict]:
        """Search Edamam Food Database API"""
        try:
            url = "https://api.edamam.com/api/food-database/v2/parser"
            params = {
                'app_id': self.edamam_app_id,
                'app_key': self.edamam_app_key,
                'ingr': query,
                'nutrition-type': 'cooking'
            }
            
            response = requests.get(url, params=params, timeout=5)
            if response.status_code != 200:
                return []
            
            data = response.json()
            foods = data.get('hints', [])
            
            results = []
            for hint in foods[:limit]:
                food = hint.get('food', {})
                nutrition_data = self._parse_edamam_nutrition(food)
                if nutrition_data:
                    results.append(nutrition_data)
            
            return results
            
        except Exception as e:
            print(f"Edamam API error: {e}")
            return []
    
    def _parse_usda_nutrition(self, food_data: Dict) -> Optional[Dict]:
        """Parse USDA food data into standardized format"""
        try:
            food_nutrients = food_data.get('foodNutrients', [])
            nutrition = {}
            
            # Map USDA nutrient IDs to our standard format
            nutrient_map = {
                '1008': 'calories',      # Energy
                '1003': 'protein',       # Protein
                '1005': 'carbs',         # Carbohydrate
                '1004': 'fat',           # Total lipid (fat)
                '1079': 'fiber',         # Fiber, total dietary
                '2000': 'sugar',         # Sugars, total
                '1093': 'sodium'         # Sodium
            }
            
            for nutrient in food_nutrients:
                nutrient_id = str(nutrient.get('nutrientId', ''))
                if nutrient_id in nutrient_map:
                    nutrition[nutrient_map[nutrient_id]] = nutrient.get('value', 0)
            
            return {
                'name': food_data.get('description', ''),
                'brand': food_data.get('brandOwner', ''),
                'calories_per_100g': nutrition.get('calories', 0),
                'protein_per_100g': nutrition.get('protein', 0),
                'carbs_per_100g': nutrition.get('carbs', 0),
                'fat_per_100g': nutrition.get('fat', 0),
                'fiber_per_100g': nutrition.get('fiber', 0),
                'sugar_per_100g': nutrition.get('sugar', 0),
                'sodium_per_100g': nutrition.get('sodium', 0),
                'source': 'usda',
                'external_id': str(food_data.get('fdcId', '')),
                'food_category': food_data.get('foodCategory', '')
            }
            
        except Exception as e:
            print(f"Error parsing USDA nutrition: {e}")
            return None
    
    def _parse_edamam_nutrition(self, food_data: Dict) -> Optional[Dict]:
        """Parse Edamam food data into standardized format"""
        try:
            nutrients = food_data.get('nutrients', {})
            
            return {
                'name': food_data.get('label', ''),
                'brand': food_data.get('brand', ''),
                'calories_per_100g': nutrients.get('ENERC_KCAL', 0),
                'protein_per_100g': nutrients.get('PROCNT', 0),
                'carbs_per_100g': nutrients.get('CHOCDF', 0),
                'fat_per_100g': nutrients.get('FAT', 0),
                'fiber_per_100g': nutrients.get('FIBTG', 0),
                'sugar_per_100g': nutrients.get('SUGAR', 0),
                'sodium_per_100g': nutrients.get('NA', 0) / 1000,  # Convert mg to g
                'source': 'edamam',
                'external_id': food_data.get('foodId', ''),
                'food_category': food_data.get('category', '')
            }
            
        except Exception as e:
            print(f"Error parsing Edamam nutrition: {e}")
            return None
    
    def _get_indian_foods(self, query: str) -> List[Dict]:
        """Return local database of Indian foods"""
        query = query.lower()
        
        indian_foods_db = [
            {
                'name': 'Roti (Chapati)',
                'brand': '',
                'calories_per_100g': 297,
                'protein_per_100g': 11.6,
                'carbs_per_100g': 55.8,
                'fat_per_100g': 4.4,
                'fiber_per_100g': 11.5,
                'sugar_per_100g': 2.7,
                'sodium_per_100g': 0.4,
                'source': 'local',
                'food_category': 'Indian Bread'
            },
            {
                'name': 'Basmati Rice (cooked)',
                'brand': '',
                'calories_per_100g': 121,
                'protein_per_100g': 2.5,
                'carbs_per_100g': 25,
                'fat_per_100g': 0.4,
                'fiber_per_100g': 0.4,
                'sugar_per_100g': 0.1,
                'sodium_per_100g': 0.001,
                'source': 'local',
                'food_category': 'Indian Rice'
            },
            {
                'name': 'Dal (Lentils cooked)',
                'brand': '',
                'calories_per_100g': 116,
                'protein_per_100g': 9,
                'carbs_per_100g': 20,
                'fat_per_100g': 0.4,
                'fiber_per_100g': 8,
                'sugar_per_100g': 1.8,
                'sodium_per_100g': 0.006,
                'source': 'local',
                'food_category': 'Indian Legumes'
            },
            {
                'name': 'Paneer',
                'brand': '',
                'calories_per_100g': 265,
                'protein_per_100g': 18.3,
                'carbs_per_100g': 1.2,
                'fat_per_100g': 20.8,
                'fiber_per_100g': 0,
                'sugar_per_100g': 1.2,
                'sodium_per_100g': 0.18,
                'source': 'local',
                'food_category': 'Indian Dairy'
            },
            {
                'name': 'Idli',
                'brand': '',
                'calories_per_100g': 156,
                'protein_per_100g': 5.1,
                'carbs_per_100g': 29.2,
                'fat_per_100g': 1.7,
                'fiber_per_100g': 1.7,
                'sugar_per_100g': 0.6,
                'sodium_per_100g': 0.004,
                'source': 'local',
                'food_category': 'South Indian'
            },
            {
                'name': 'Dosa',
                'brand': '',
                'calories_per_100g': 165,
                'protein_per_100g': 4.6,
                'carbs_per_100g': 29.9,
                'fat_per_100g': 2.6,
                'fiber_per_100g': 1.2,
                'sugar_per_100g': 1.1,
                'sodium_per_100g': 0.58,
                'source': 'local',
                'food_category': 'South Indian'
            },
            {
                'name': 'Rajma (cooked)',
                'brand': '',
                'calories_per_100g': 127,
                'protein_per_100g': 8.7,
                'carbs_per_100g': 22.8,
                'fat_per_100g': 0.5,
                'fiber_per_100g': 6.4,
                'sugar_per_100g': 0.3,
                'sodium_per_100g': 0.002,
                'source': 'local',
                'food_category': 'Indian Legumes'
            },
            {
                'name': 'Curd (Yogurt)',
                'brand': '',
                'calories_per_100g': 98,
                'protein_per_100g': 11,
                'carbs_per_100g': 4.7,
                'fat_per_100g': 4.3,
                'fiber_per_100g': 0,
                'sugar_per_100g': 4.7,
                'sodium_per_100g': 0.364,
                'source': 'local',
                'food_category': 'Indian Dairy'
            }
        ]
        
        # Filter foods that match the query
        matching_foods = []
        for food in indian_foods_db:
            if query in food['name'].lower() or any(word in food['name'].lower() for word in query.split()):
                matching_foods.append(food)
        
        return matching_foods