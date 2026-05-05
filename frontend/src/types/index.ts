// API Response Types
export interface Recommendation {
    rank: number;
    product_id: number;
    category: string;
    price: number;
    behavior_score: number;
    user_rating: number;
    recommendation_reason: string;
}

export interface RecommendationResponse {
    success: boolean;
    user_id: number;
    total_interactions: number;
    recommendations: Recommendation[];
    evolution_stats?: {
        final_best_fitness: number;
        generations: number;
        total_fitness_sum: number;
    };
    error?: string;
    note?: string;
}

export interface Product {
    product_id: number;
    category: string;
    price: number;
    total_interactions?: number;
    avg_interaction_score?: number;
}

export interface UserBehavior {
    user_id: number;
    total_interactions: number;
    total_score: number;
    avg_score: number;
    unique_products: number;
}

export interface SystemStats {
    total_users: number;
    total_products: number;
    total_interactions: number;
    total_ratings: number;
    categories: string[];
}

export interface SystemHealth {
    status: string;
    data_loaded: boolean;
}

export interface ComparisonResponse {
    success: boolean;
    count: number;
    products: Product[];
}

export interface BulkRecommendationRequest {
    user_ids: number[];
    top_k: number;
}

export interface BulkRecommendationResponse {
    success: boolean;
    total_users: number;
    results: {
        [key: number]: RecommendationResponse;
    };
}

// Cart and Wishlist Types
export interface CartItem {
    product_id: number;
    category: string;
    price: number;
    quantity: number;
    addedAt: number;
}

export interface WishlistItem {
    product_id: number;
    category: string;
    price: number;
    addedAt: number;
}

// UI State Types
export interface LoadingState {
    isLoading: boolean;
    error: string | null;
    success?: boolean;
}
