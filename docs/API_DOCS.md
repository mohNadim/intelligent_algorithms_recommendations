# API Documentation

Complete reference for the Recommendation System REST API.

---

## Base URL
```
http://localhost:5000/api
```

---

## Endpoints

### 1. Get Recommendations

**Endpoint**: `GET /recommendations/<user_id>`

**Description**: Get top-K product recommendations for a specific user based on their behavior history.

**Parameters**:
- `user_id` (path) - Integer, user identifier (1-1000)
- `top_k` (query, optional) - Integer, number of recommendations (1-20, default: 5)
- `include_stats` (query, optional) - Boolean, include GA evolution stats (default: false)

**Example Request**:
```bash
GET /api/recommendations/5?top_k=5
GET /api/recommendations/42?top_k=10&include_stats=true
```

**Example Response** (Success):
```json
{
  "success": true,
  "user_id": 5,
  "total_interactions": 11,
  "recommendations": [
    {
      "rank": 1,
      "product_id": 394,
      "category": "Electronics",
      "price": 462,
      "behavior_score": 5,
      "user_rating": 0,
      "recommendation_reason": "frequently purchased"
    },
    {
      "rank": 2,
      "product_id": 42,
      "category": "Home Appliances",
      "price": 1957,
      "behavior_score": 3,
      "user_rating": 4,
      "recommendation_reason": "commonly viewed/clicked; positively rated"
    }
  ],
  "evolution_stats": {
    "final_best_fitness": 15.0,
    "generations": 20,
    "total_fitness_sum": 295.5
  }
}
```

**Example Response** (User Not Found):
```json
{
  "success": false,
  "error": "User 999999 not found",
  "recommendations": [],
  "user_id": 999999
}
```

**Response Status Codes**:
- `200 OK` - Recommendations retrieved successfully
- `404 Not Found` - User does not exist
- `400 Bad Request` - Invalid parameters
- `500 Internal Server Error` - Server error

---

### 2. Bulk Recommendations

**Endpoint**: `POST /recommendations/bulk`

**Description**: Get recommendations for multiple users in a single request.

**Request Body**:
```json
{
  "user_ids": [1, 5, 10, 15, 20],
  "top_k": 5
}
```

**Parameters**:
- `user_ids` (required) - Array of integers, user identifiers
- `top_k` (required) - Integer, recommendations per user (1-20)

**Example Request**:
```bash
curl -X POST http://localhost:5000/api/recommendations/bulk \
  -H "Content-Type: application/json" \
  -d '{"user_ids": [1, 5, 10, 15], "top_k": 5}'
```

**Example Response**:
```json
{
  "success": true,
  "total_users": 4,
  "results": {
    "1": {
      "success": true,
      "user_id": 1,
      "total_interactions": 8,
      "recommendations": [...]
    },
    "5": {
      "success": true,
      "user_id": 5,
      "total_interactions": 11,
      "recommendations": [...]
    },
    ...
  }
}
```

**Response Status Codes**:
- `200 OK` - Bulk processing completed
- `400 Bad Request` - Missing user_ids or top_k
- `500 Internal Server Error` - Server error

---

### 3. Get Product Information

**Endpoint**: `GET /products/<product_id>`

**Description**: Retrieve detailed information about a specific product.

**Parameters**:
- `product_id` (path) - Integer, product identifier (1-500)

**Example Request**:
```bash
GET /api/products/394
```

**Example Response** (Success):
```json
{
  "product_id": 394,
  "category": "Electronics",
  "price": 462,
  "total_interactions": 145,
  "avg_interaction_score": 2.8
}
```

**Example Response** (Not Found):
```json
{
  "error": "Product not found"
}
```

**Response Status Codes**:
- `200 OK` - Product information retrieved
- `404 Not Found` - Product does not exist
- `500 Internal Server Error` - Server error

---

### 4. Compare Products

**Endpoint**: `POST /products/compare`

**Description**: Compare statistics for multiple products.

**Request Body**:
```json
{
  "product_ids": [10, 20, 30, 40, 50]
}
```

**Example Request**:
```bash
curl -X POST http://localhost:5000/api/products/compare \
  -H "Content-Type: application/json" \
  -d '{"product_ids": [10, 20, 30]}'
```

**Example Response**:
```json
{
  "success": true,
  "count": 3,
  "products": [
    {
      "product_id": 10,
      "category": "Sports",
      "price": 1298,
      "total_interactions": 27,
      "avg_interaction_score": 2.15
    },
    {
      "product_id": 20,
      "category": "Toys",
      "price": 1543,
      "total_interactions": 39,
      "avg_interaction_score": 2.85
    },
    ...
  ]
}
```

**Response Status Codes**:
- `200 OK` - Comparison completed
- `400 Bad Request` - Missing product_ids
- `500 Internal Server Error` - Server error

---

### 5. User Behavior Summary

**Endpoint**: `GET /users/<user_id>/behavior`

**Description**: Get user's interaction history and behavior statistics.

**Parameters**:
- `user_id` (path) - Integer, user identifier (1-1000)

**Example Request**:
```bash
GET /api/users/5/behavior
```

**Example Response** (Success):
```json
{
  "user_id": 5,
  "total_interactions": 11,
  "total_score": 53,
  "avg_score": 4.818,
  "unique_products": 10
}
```

**Explanation of Fields**:
- `total_interactions` - Total number of behavior records (views + clicks + purchases)
- `total_score` - Sum of all behavior scores (views×1 + clicks×2 + purchases×5)
- `avg_score` - Average score per interaction
- `unique_products` - Number of different products interacted with

**Response Status Codes**:
- `200 OK` - User behavior retrieved
- `404 Not Found` - User does not exist
- `500 Internal Server Error` - Server error

---

### 6. System Statistics

**Endpoint**: `GET /system/stats`

**Description**: Get overall system statistics and metadata.

**Example Request**:
```bash
GET /api/system/stats
```

**Example Response**:
```json
{
  "total_users": 1000,
  "total_products": 500,
  "total_interactions": 13500,
  "total_ratings": 5000,
  "categories": [
    "Toys",
    "Electronics",
    "Home Appliances",
    "Clothes",
    "Sports",
    "Perfumes",
    "Books"
  ]
}
```

**Response Status Codes**:
- `200 OK` - Statistics retrieved
- `500 Internal Server Error` - Server error

---

### 7. Health Check

**Endpoint**: `GET /system/health`

**Description**: Check if the server is running and data is loaded.

**Example Request**:
```bash
GET /api/system/health
```

**Example Response**:
```json
{
  "status": "healthy",
  "data_loaded": true
}
```

**Response Status Codes**:
- `200 OK` - Server is healthy
- `500 Internal Server Error` - Server is down or data not loaded

---

## Response Format

All responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "data": {...}
}
```

### Error Response
```json
{
  "error": "Error message describing what went wrong"
}
```

### Paginated Response (Future)
```json
{
  "success": true,
  "page": 1,
  "total_pages": 5,
  "data": [...]
}
```

---

## Error Codes

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Request successful |
| 400 | Bad Request | Missing required parameters |
| 404 | Not Found | User/Product doesn't exist |
| 405 | Method Not Allowed | Used POST instead of GET |
| 500 | Internal Server Error | Server-side error |

### Custom Error Messages

| Error | Message |
|-------|---------|
| User Not Found | "User {id} not found" |
| Product Not Found | "Product not found" |
| Missing Parameters | "{field} list is required" |
| Invalid Input | "Invalid {field}" |

---

## Authentication

Currently, the API has **no authentication**. In production, add:

```python
from flask_httpauth import HTTPBasicAuth
auth = HTTPBasicAuth()

@auth.login_required
@app.route('/api/recommendations/<int:user_id>')
def get_recommendations(user_id):
    ...
```

---

## Rate Limiting

No rate limiting is currently implemented. For production:

```python
from flask_limiter import Limiter
limiter = Limiter(app)

@limiter.limit("100 per hour")
@app.route('/api/recommendations/<int:user_id>')
def get_recommendations(user_id):
    ...
```

---

## Performance

### Benchmarks (Default settings)
- Single recommendation: ~5ms
- Bulk (50 users): ~250ms
- Throughput: ~200 recommendations/sec

### Optimization Tips

1. **Reduce GA generations** for faster responses
2. **Cache results** for frequently accessed users
3. **Use bulk endpoint** instead of multiple single requests
4. **Implement CDN** for API responses

---

## Examples

### cURL Examples

```bash
# Get recommendations
curl -X GET "http://localhost:5000/api/recommendations/5?top_k=5"

# Get bulk recommendations
curl -X POST "http://localhost:5000/api/recommendations/bulk" \
  -H "Content-Type: application/json" \
  -d '{"user_ids": [1,5,10], "top_k": 5}'

# Get product info
curl -X GET "http://localhost:5000/api/products/394"

# Compare products
curl -X POST "http://localhost:5000/api/products/compare" \
  -H "Content-Type: application/json" \
  -d '{"product_ids": [10, 20, 30]}'

# Get user behavior
curl -X GET "http://localhost:5000/api/users/5/behavior"

# Get system stats
curl -X GET "http://localhost:5000/api/system/stats"
```

### Python Examples

```python
import requests

BASE_URL = "http://localhost:5000/api"

# Get recommendations
response = requests.get(f"{BASE_URL}/recommendations/5?top_k=5")
data = response.json()

# Bulk recommendations
response = requests.post(
    f"{BASE_URL}/recommendations/bulk",
    json={"user_ids": [1,5,10], "top_k": 5}
)
data = response.json()

# Product comparison
response = requests.post(
    f"{BASE_URL}/products/compare",
    json={"product_ids": [10, 20, 30]}
)
data = response.json()
```

### JavaScript Examples

```javascript
// Get recommendations
fetch('http://localhost:5000/api/recommendations/5?top_k=5')
  .then(r => r.json())
  .then(data => console.log(data));

// Bulk recommendations
fetch('http://localhost:5000/api/recommendations/bulk', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({user_ids: [1,5,10], top_k: 5})
})
.then(r => r.json())
.then(data => console.log(data));
```

---

## Versioning

Current API Version: **1.0**

Future versions will maintain backward compatibility with `v1.0` endpoints.

---

## Support

For issues or questions:
1. Check [QUICKSTART.md](QUICKSTART.md) for common issues
2. Review [README.md](README.md) for detailed documentation
3. Check [USAGE_EXAMPLES.py](USAGE_EXAMPLES.py) for code samples
4. Run [test_system.py](test_system.py) for system validation

---

**Last Updated**: April 2026  
**Status**: Stable  
**Maintained**: Active
