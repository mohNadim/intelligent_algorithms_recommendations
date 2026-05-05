"""
Data Handler Module
Loads and processes data from Excel files
"""
import pandas as pd
from typing import Dict, List, Tuple
import os


class DataHandler:
    """Handles loading and processing of all data files"""
    
    def __init__(self, data_dir: str = '.'):
        """
        Initialize DataHandler
        
        Args:
            data_dir: Directory containing Excel files
        """
        self.data_dir = data_dir
        self.behavior_data = None
        self.users_data = None
        self.products_data = None
        self.ratings_data = None
        self.behavior_scores = None  # Cached behavior scores
        
    def load_all_data(self) -> bool:
        """Load all data files"""
        try:
            self.behavior_data = pd.read_excel(
                os.path.join(self.data_dir, 'behavior_15500.xlsx')
            )
            self.users_data = pd.read_excel(
                os.path.join(self.data_dir, 'users.xlsx')
            )
            self.products_data = pd.read_excel(
                os.path.join(self.data_dir, 'products.xlsx')
            )
            self.ratings_data = pd.read_excel(
                os.path.join(self.data_dir, 'ratings.xlsx')
            )
            self._prepare_behavior_scores()
            return True
        except Exception as e:
            print(f"Error loading data: {e}")
            return False
    
    def _prepare_behavior_scores(self):
        """
        Prepare behavior scores for quick lookup
        Scoring weights: viewed=1, clicked=2, purchased=5
        """
        # Calculate score for each (user_id, product_id) pair
        behavior_copy = self.behavior_data.copy()
        behavior_copy['score'] = (
            behavior_copy['viewed'] * 1 + 
            behavior_copy['clicked'] * 2 + 
            behavior_copy['purchased'] * 5
        )
        self.behavior_scores = behavior_copy[['user_id', 'product_id', 'score']]
    
    def get_user_products_scores(self, user_id: int) -> Dict[int, float]:
        """
        Get all products with their scores for a specific user
        
        Args:
            user_id: User ID
            
        Returns:
            Dictionary mapping product_id -> score
        """
        if self.behavior_scores is None:
            return {}
        
        user_scores = self.behavior_scores[
            self.behavior_scores['user_id'] == user_id
        ]
        return dict(zip(user_scores['product_id'], user_scores['score']))
    
    def get_product_info(self, product_id: int) -> Dict:
        """Get product information"""
        if self.products_data is None:
            return {}
        
        product = self.products_data[
            self.products_data['product_id'] == product_id
        ]
        if product.empty:
            return {}
        
        row = product.iloc[0]
        return {
            'product_id': product_id,
            'category': row['category'],
            'price': row['price']
        }
    
    def get_all_product_ids(self) -> List[int]:
        """Get list of all available product IDs"""
        if self.products_data is None:
            return []
        return self.products_data['product_id'].tolist()
    
    def get_user_rating(self, user_id: int, product_id: int) -> float:
        """
        Get user's rating for a product if exists
        
        Args:
            user_id: User ID
            product_id: Product ID
            
        Returns:
            Rating (1-5) or 0 if no rating exists
        """
        if self.ratings_data is None:
            return 0
        
        rating = self.ratings_data[
            (self.ratings_data['user_id'] == user_id) &
            (self.ratings_data['product_id'] == product_id)
        ]
        
        if rating.empty:
            return 0
        return rating.iloc[0]['rating']
    
    def get_user_behavior_summary(self, user_id: int) -> Dict:
        """Get summary of user's behavior"""
        if self.behavior_scores is None:
            return {}
        
        user_behavior = self.behavior_scores[
            self.behavior_scores['user_id'] == user_id
        ]
        
        return {
            'total_interactions': len(user_behavior),
            'total_score': user_behavior['score'].sum(),
            'avg_score': user_behavior['score'].mean(),
            'unique_products': user_behavior['product_id'].nunique()
        }
    
    def validate_user_exists(self, user_id: int) -> bool:
        """Check if user exists in the system"""
        if self.users_data is None:
            return False
        return user_id in self.users_data['user_id'].values
    
    def validate_product_exists(self, product_id: int) -> bool:
        """Check if product exists in the system"""
        if self.products_data is None:
            return False
        return product_id in self.products_data['product_id'].values

    def log_interaction(self, user_id: int, product_id: int, action_type: str) -> bool:
        """
        Log an interaction from the frontend and update scores.
        
        Args:
            user_id: User ID
            product_id: Product ID
            action_type: 'view' | 'add_to_cart' | 'purchase' | 'wish'
            
        Returns:
            bool indicating success
        """
        if self.behavior_data is None or self.behavior_scores is None:
            return False
            
        if not self.validate_user_exists(user_id) or not self.validate_product_exists(product_id):
            return False

        # Weights: view=1, add_to_cart=2 (simulates clicked), purchase=5, wish=2 (simulates clicked)
        points_map = {
            'view': 1,
            'add_to_cart': 2,
            'wish': 2,
            'purchase': 5
        }
        
        added_score = points_map.get(action_type, 0)
        
        # Check if record exists
        mask = (self.behavior_data['user_id'] == user_id) & (self.behavior_data['product_id'] == product_id)
        
        if mask.any():
            idx = self.behavior_data[mask].index[0]
            if action_type == 'view':
                self.behavior_data.at[idx, 'viewed'] += 1
            elif action_type in ['add_to_cart', 'wish']:
                self.behavior_data.at[idx, 'clicked'] += 1
            elif action_type == 'purchase':
                self.behavior_data.at[idx, 'purchased'] += 1
                
        else:
            # Add new row
            new_row = {
                'behavior_id': self.behavior_data['behavior_id'].max() + 1 if not self.behavior_data.empty else 1,
                'user_id': user_id,
                'product_id': product_id,
                'viewed': 1 if action_type == 'view' else 0,
                'clicked': 1 if action_type in ['add_to_cart', 'wish'] else 0,
                'purchased': 1 if action_type == 'purchase' else 0,
                'date_time': pd.Timestamp.now().strftime('%Y-%m-%d %H:%M:%S')
            }
            self.behavior_data = pd.concat([self.behavior_data, pd.DataFrame([new_row])], ignore_index=True)

        # Re-prepare scores
        self._prepare_behavior_scores()
        return True
