"""
API Usage Examples
Comprehensive examples of how to use the recommendation system
"""

# ============== BASIC SETUP ==============

# Start the server:
# $ cd /Users/mhd/svu_projects/bia601_project
# $ python app.py
# 
# Server will run on http://localhost:5000


# ============== CURL EXAMPLES ==============

"""
1. GET RECOMMENDATIONS FOR A SINGLE USER
"""

# Basic request (5 recommendations)
# curl "http://localhost:5000/api/recommendations/5"

# With custom number of recommendations
# curl "http://localhost:5000/api/recommendations/5?top_k=10"

# Include GA evolution statistics
# curl "http://localhost:5000/api/recommendations/5?include_stats=true"

# Response example:
# {
#   "success": true,
#   "user_id": 5,
#   "total_interactions": 11,
#   "recommendations": [
#     {
#       "rank": 1,
#       "product_id": 394,
#       "category": "Electronics",
#       "price": 462,
#       "behavior_score": 5,
#       "user_rating": 0,
#       "recommendation_reason": "frequently purchased"
#     },
#     ...
#   ],
#   "evolution_stats": {
#     "final_best_fitness": 15.0,
#     "generations": 20,
#     "total_fitness_sum": 295.5
#   }
# }


"""
2. GET BULK RECOMMENDATIONS FOR MULTIPLE USERS
"""

# curl -X POST http://localhost:5000/api/recommendations/bulk \
#   -H "Content-Type: application/json" \
#   -d '{
#     "user_ids": [1, 5, 10, 25, 100],
#     "top_k": 5
#   }'

# Response includes recommendations for each user


"""
3. GET PRODUCT INFORMATION
"""

# curl "http://localhost:5000/api/products/394"

# Response:
# {
#   "product_id": 394,
#   "category": "Electronics",
#   "price": 462,
#   "total_interactions": 145,
#   "avg_interaction_score": 2.8
# }


"""
4. COMPARE MULTIPLE PRODUCTS
"""

# curl -X POST http://localhost:5000/api/products/compare \
#   -H "Content-Type: application/json" \
#   -d '{
#     "product_ids": [10, 20, 30, 40, 50]
#   }'

# Response includes stats for each product


"""
5. USER BEHAVIOR SUMMARY
"""

# curl "http://localhost:5000/api/users/5/behavior"

# Response:
# {
#   "user_id": 5,
#   "total_interactions": 11,
#   "total_score": 53,
#   "avg_score": 4.818,
#   "unique_products": 10
# }


"""
6. SYSTEM STATISTICS
"""

# curl "http://localhost:5000/api/system/stats"

# Response:
# {
#   "total_users": 1000,
#   "total_products": 500,
#   "total_interactions": 13500,
#   "total_ratings": 5000,
#   "categories": ["Toys", "Electronics", "Clothes", ...]
# }


"""
7. HEALTH CHECK
"""

# curl "http://localhost:5000/api/system/health"

# Response:
# {
#   "status": "healthy",
#   "data_loaded": true
# }


# ============== PYTHON CLIENT EXAMPLE ==============

import requests
import json
from typing import List, Dict

class RecommendationClient:
    """Client for the Recommendation API"""
    
    def __init__(self, base_url: str = "http://localhost:5000"):
        self.base_url = base_url
    
    def get_recommendations(self, user_id: int, top_k: int = 5) -> Dict:
        """Get recommendations for a user"""
        url = f"{self.base_url}/api/recommendations/{user_id}"
        params = {'top_k': top_k}
        response = requests.get(url, params=params)
        return response.json()
    
    def get_bulk_recommendations(self, user_ids: List[int], top_k: int = 5) -> Dict:
        """Get recommendations for multiple users"""
        url = f"{self.base_url}/api/recommendations/bulk"
        data = {'user_ids': user_ids, 'top_k': top_k}
        response = requests.post(url, json=data)
        return response.json()
    
    def get_product_info(self, product_id: int) -> Dict:
        """Get product information"""
        url = f"{self.base_url}/api/products/{product_id}"
        response = requests.get(url)
        return response.json()
    
    def compare_products(self, product_ids: List[int]) -> Dict:
        """Compare multiple products"""
        url = f"{self.base_url}/api/products/compare"
        data = {'product_ids': product_ids}
        response = requests.post(url, json=data)
        return response.json()
    
    def get_user_behavior(self, user_id: int) -> Dict:
        """Get user behavior summary"""
        url = f"{self.base_url}/api/users/{user_id}/behavior"
        response = requests.get(url)
        return response.json()
    
    def get_system_stats(self) -> Dict:
        """Get system statistics"""
        url = f"{self.base_url}/api/system/stats"
        response = requests.get(url)
        return response.json()


# ============== USAGE EXAMPLES ==============

# Example 1: Get recommendations
# client = RecommendationClient()
# result = client.get_recommendations(user_id=5, top_k=5)
# 
# if result['success']:
#     print(f"Recommendations for user {result['user_id']}:")
#     for rec in result['recommendations']:
#         print(f"  {rec['rank']}. Product {rec['product_id']} (${rec['price']})")
#         print(f"     {rec['recommendation_reason']}")


# Example 2: Analyze product performance
# product_info = client.get_product_info(394)
# print(f"Product 394:")
# print(f"  Category: {product_info['category']}")
# print(f"  Price: ${product_info['price']}")
# print(f"  Total interactions: {product_info['total_interactions']}")
# print(f"  Avg interaction score: {product_info['avg_interaction_score']:.2f}")


# Example 3: Compare recommendations for multiple users
# users = [5, 10, 15, 20, 25]
# bulk_result = client.get_bulk_recommendations(users, top_k=3)
#
# for user_id, recommendations in bulk_result['results'].items():
#     if recommendations['success']:
#         products = [r['product_id'] for r in recommendations['recommendations']]
#         print(f"User {user_id}: {products}")


# Example 4: Monitor system performance
# stats = client.get_system_stats()
# print(f"System Statistics:")
# print(f"  Users: {stats['total_users']}")
# print(f"  Products: {stats['total_products']}")
# print(f"  Total interactions: {stats['total_interactions']}")
# print(f"  Categories: {', '.join(stats['categories'])}")


# ============== DIRECT PYTHON USAGE ==============

# If you want to use the system without Flask:

from data_handler import DataHandler
from recommender_service import RecommenderService

# Initialize
handler = DataHandler('./data')
handler.load_all_data()
service = RecommenderService(handler)

# Get recommendations
result = service.get_recommendations(user_id=5, top_k=5)

# Process results
for rec in result['recommendations']:
    print(f"{rec['rank']}. Product {rec['product_id']}")
    print(f"   Category: {rec['category']}, Price: ${rec['price']}")
    print(f"   Reason: {rec['recommendation_reason']}")


# ============== ADVANCED CUSTOMIZATION ==============

# Adjust GA parameters for different speed/quality tradeoffs:

# Fast recommendations (speed prioritized)
service.ga_population_size = 20  # Smaller population
service.ga_generations = 5       # Fewer generations
# Result: ~0.001s per recommendation

# Balanced (default)
service.ga_population_size = 50
service.ga_generations = 20
# Result: ~0.005s per recommendation

# High quality (accuracy prioritized)
service.ga_population_size = 100
service.ga_generations = 50
# Result: ~0.02s per recommendation


# ============== BATCH PROCESSING ==============

import time

# Process large batch of users
users_to_recommend = list(range(1, 101))  # Users 1-100
batch_size = 20
results = {}

for i in range(0, len(users_to_recommend), batch_size):
    batch = users_to_recommend[i:i+batch_size]
    for user_id in batch:
        result = service.get_recommendations(user_id, top_k=5)
        results[user_id] = result
    print(f"Processed {min(i+batch_size, len(users_to_recommend))}/{len(users_to_recommend)} users")

# Analyze results
successful = sum(1 for r in results.values() if r['success'])
print(f"Successfully generated {successful}/{len(results)} recommendations")


# ============== ERROR HANDLING ==============

import requests
from requests.exceptions import ConnectionError, Timeout

try:
    client = RecommendationClient("http://localhost:5000")
    
    # Handle non-existent user
    result = client.get_recommendations(999999)
    if not result['success']:
        print(f"Error: {result['error']}")
    
    # Handle connection errors
    try:
        result = client.get_recommendations(5)
    except ConnectionError:
        print("Error: Cannot connect to server. Is it running?")
    except Timeout:
        print("Error: Request timeout. Server may be overloaded.")
    
    # Handle invalid input
    result = client.get_recommendations(5, top_k=0)  # Returns error
    
except Exception as e:
    print(f"Unexpected error: {e}")


# ============== PERFORMANCE BENCHMARKING ==============

import timeit

# Single user recommendation
def single_user():
    client = RecommendationClient()
    return client.get_recommendations(5, top_k=5)

# Time single recommendation
time_taken = timeit.timeit(single_user, number=1)
print(f"Single recommendation: {time_taken:.3f}s")

# Bulk recommendations
def bulk_users():
    client = RecommendationClient()
    return client.get_bulk_recommendations([1, 5, 10, 15, 20], top_k=5)

time_taken = timeit.timeit(bulk_users, number=1)
print(f"Bulk (5 users): {time_taken:.3f}s")
