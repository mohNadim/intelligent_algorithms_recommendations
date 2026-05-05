"""
Flask Application
Main API endpoints for the recommendation system
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
from data_handler import DataHandler
from recommender_service import RecommenderService
import os


# Initialize Flask app
app = Flask(__name__)
app.config['JSON_SORT_KEYS'] = False

# Enable CORS for all routes
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Initialize data and services
data_handler = DataHandler(data_dir='./data')
recommender_service = None


@app.before_request
def initialize():
    """Initialize services on first request"""
    global recommender_service
    if recommender_service is None:
        if not data_handler.load_all_data():
            return jsonify({'error': 'Failed to load data'}), 500
        recommender_service = RecommenderService(data_handler)


# ============== RECOMMENDATION ENDPOINTS ==============

@app.route('/api/recommendations/<int:user_id>', methods=['GET'])
def get_recommendations(user_id):
    """
    Get top-K product recommendations for a user
    
    Query Parameters:
        - top_k: Number of recommendations (default: 5, max: 20)
        - include_stats: Include GA evolution statistics (default: false)
    
    Response:
        {
            "success": true/false,
            "user_id": int,
            "recommendations": [
                {
                    "rank": 1,
                    "product_id": int,
                    "category": string,
                    "price": float,
                    "behavior_score": float,
                    "user_rating": float,
                    "recommendation_reason": string
                },
                ...
            ],
            "total_interactions": int,
            "evolution_stats": {...}
        }
    """
    try:
        top_k = request.args.get('top_k', 5, type=int)
        top_k = min(max(top_k, 1), 20)  # Clamp between 1-20
        
        result = recommender_service.get_recommendations(user_id, top_k)
        
        include_stats = request.args.get('include_stats', 'false').lower() == 'true'
        if not include_stats and 'evolution_stats' in result:
            del result['evolution_stats']
        
        return jsonify(result), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/recommendations/bulk', methods=['POST'])
def get_bulk_recommendations():
    """
    Get recommendations for multiple users
    
    Request Body:
        {
            "user_ids": [1, 2, 3, ...],
            "top_k": 5
        }
    """
    try:
        data = request.get_json()
        user_ids = data.get('user_ids', [])
        top_k = data.get('top_k', 5)
        top_k = min(max(top_k, 1), 20)
        
        if not user_ids:
            return jsonify({'error': 'user_ids list is required'}), 400
        
        results = recommender_service.bulk_recommendations(user_ids, top_k)
        
        return jsonify({
            'success': True,
            'total_users': len(user_ids),
            'results': results
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============== PRODUCT INFORMATION ENDPOINTS ==============

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product_info(product_id):
    """
    Get detailed information about a product
    
    Response:
        {
            "product_id": int,
            "category": string,
            "price": float,
            "total_interactions": int,
            "avg_interaction_score": float
        }
    """
    try:
        product_info = data_handler.get_product_info(product_id)
        
        if not product_info:
            return jsonify({'error': 'Product not found'}), 404
        
        # Get interaction statistics
        product_interactions = data_handler.behavior_scores[
            data_handler.behavior_scores['product_id'] == product_id
        ]
        
        product_info['total_interactions'] = int(len(product_interactions))
        product_info['avg_interaction_score'] = float(
            product_interactions['score'].mean() 
            if not product_interactions.empty else 0
        )
        product_info['product_id'] = int(product_info['product_id'])
        product_info['price'] = int(product_info['price'])
        product_info['category'] = str(product_info['category'])
        
        return jsonify(product_info), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/products/compare', methods=['POST'])
def compare_products():
    """
    Compare multiple products
    
    Request Body:
        {
            "product_ids": [1, 2, 3, ...]
        }
    """
    try:
        data = request.get_json()
        product_ids = data.get('product_ids', [])
        
        if not product_ids:
            return jsonify({'error': 'product_ids list is required'}), 400
        
        comparison = recommender_service.compare_products(product_ids)
        
        return jsonify({
            'success': True,
            'count': len(comparison),
            'products': comparison
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============== USER INFORMATION ENDPOINTS ==============

@app.route('/api/users/<int:user_id>/behavior', methods=['GET'])
def get_user_behavior(user_id):
    """
    Get user's behavior summary and history statistics
    
    Response:
        {
            "user_id": int,
            "total_interactions": int,
            "total_score": float,
            "avg_score": float,
            "unique_products": int
        }
    """
    try:
        if not data_handler.validate_user_exists(user_id):
            return jsonify({'error': 'User not found'}), 404
        
        summary = data_handler.get_user_behavior_summary(user_id)
        summary['user_id'] = int(user_id)
        summary['total_interactions'] = int(summary.get('total_interactions', 0))
        summary['total_score'] = int(summary.get('total_score', 0))
        summary['avg_score'] = float(summary.get('avg_score', 0))
        summary['unique_products'] = int(summary.get('unique_products', 0))
        
        return jsonify(summary), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============== INTERACTION ENDPOINTS ==============

@app.route('/api/interactions', methods=['POST'])
def track_interaction():
    """
    Track user interactions (views, cart adds, purchases) to feed the GA live
    
    Request Body:
        {
            "user_id": 1,
            "product_id": 2,
            "action_type": "view" | "add_to_cart" | "purchase" | "wish"
        }
    """
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        product_id = data.get('product_id')
        action_type = data.get('action_type')

        if not all([user_id, product_id, action_type]):
            return jsonify({'error': 'Missing required fields'}), 400

        # Pass it to data_handler to log the interaction
        success = data_handler.log_interaction(user_id, product_id, action_type)

        if success:
            return jsonify({'success': True, 'message': 'Interaction logged successfully'}), 200
        else:
            return jsonify({'success': False, 'message': 'Failed to log interaction'}), 400

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


# ============== SYSTEM ENDPOINTS ==============

@app.route('/api/system/stats', methods=['GET'])
def get_system_stats():
    """
    Get system statistics
    
    Response:
        {
            "total_users": int,
            "total_products": int,
            "total_interactions": int,
            "total_ratings": int
        }
    """
    try:
        categories_list = data_handler.products_data['category'].unique().tolist()
        categories_list = [str(c) for c in categories_list]
        
        return jsonify({
            'total_users': int(len(data_handler.users_data)),
            'total_products': int(len(data_handler.products_data)),
            'total_interactions': int(len(data_handler.behavior_scores)),
            'total_ratings': int(len(data_handler.ratings_data)),
            'categories': categories_list
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/system/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'data_loaded': data_handler.behavior_data is not None
    }), 200


# ============== ERROR HANDLERS ==============

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(405)
def method_not_allowed(error):
    """Handle 405 errors"""
    return jsonify({'error': 'Method not allowed'}), 405


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'error': 'Internal server error'}), 500


# ============== MAIN ==============

if __name__ == '__main__':
    # Check if data files exist
    required_files = [
        'data/behavior_15500.xlsx',
        'data/users.xlsx',
        'data/products.xlsx',
        'data/ratings.xlsx'
    ]
    
    missing_files = [f for f in required_files if not os.path.exists(f)]
    if missing_files:
        print(f"Error: Missing data files: {missing_files}")
        exit(1)
    
    # Get port from environment or use default
    import sys
    port = 5001
    if '--port' in sys.argv:
        port_idx = sys.argv.index('--port') + 1
        if port_idx < len(sys.argv):
            port = int(sys.argv[port_idx])
    
    print("=" * 60)
    print("Starting Recommendation System API")
    print("=" * 60)
    print("GA-Based Recommendation Engine")
    print("Version 1.0")
    print("")
    print(f"🚀 Server running on: http://localhost:{port}")
    print("")
    print("Available Endpoints:")
    print("GET  /api/recommendations/<user_id>")
    print("POST /api/recommendations/bulk")
    print("GET  /api/products/<product_id>")
    print("POST /api/products/compare")
    print("GET  /api/users/<user_id>/behavior")
    print("GET  /api/system/stats")
    print("GET  /api/system/health")
    print("")
    print("=" * 60)
    
    try:
        app.run(debug=True, host='0.0.0.0', port=5001)
    except OSError as e:
        print(f"\n❌ Error: Port {port} is already in use!")
        print(f"Try a different port: python app.py --port 5001")
        exit(1)
