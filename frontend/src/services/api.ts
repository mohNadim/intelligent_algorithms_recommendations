import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type {
    RecommendationResponse,
    Product,
    UserBehavior,
    SystemStats,
    SystemHealth,
    ComparisonResponse,
    BulkRecommendationRequest,
    BulkRecommendationResponse,
} from '../types';

class ApiClient {
    private client: AxiosInstance;

    constructor() {
        const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';
        this.client = axios.create({
            baseURL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }

    // Recommendation Endpoints
    async getRecommendations(
        userId: number,
        topK: number = 5,
        includeStats: boolean = false
    ): Promise<RecommendationResponse> {
        try {
            const response = await this.client.get<RecommendationResponse>(
                `/recommendations/${userId}`,
                {
                    params: {
                        top_k: topK,
                        include_stats: includeStats,
                    },
                }
            );
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    async getBulkRecommendations(
        request: BulkRecommendationRequest
    ): Promise<BulkRecommendationResponse> {
        try {
            const response = await this.client.post<BulkRecommendationResponse>(
                '/recommendations/bulk',
                request
            );
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    // Product Endpoints
    async getProductInfo(productId: number): Promise<Product> {
        try {
            const response = await this.client.get<Product>(`/products/${productId}`);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    async compareProducts(productIds: number[]): Promise<ComparisonResponse> {
        try {
            const response = await this.client.post<ComparisonResponse>(
                '/products/compare',
                { product_ids: productIds }
            );
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    // User Endpoints
    async getUserBehavior(userId: number): Promise<UserBehavior> {
        try {
            const response = await this.client.get<UserBehavior>(
                `/users/${userId}/behavior`
            );
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    // System Endpoints
    async getSystemStats(): Promise<SystemStats> {
        try {
            const response = await this.client.get<SystemStats>('/system/stats');
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    async getSystemHealth(): Promise<SystemHealth> {
        try {
            const response = await this.client.get<SystemHealth>('/system/health');
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    // Interaction Endpoint
    async trackInteraction(userId: number, productId: number, actionType: 'view' | 'add_to_cart' | 'purchase' | 'wish'): Promise<void> {
        try {
            await this.client.post('/interactions', {
                user_id: userId,
                product_id: productId,
                action_type: actionType
            });
        } catch (error) {
            console.error('Failed to track interaction:', this.handleError(error));
        }
    }

    // Error handling
    private handleError(error: unknown): Error {
        if (axios.isAxiosError(error)) {
            const message =
                error.response?.data?.error ||
                error.message ||
                'حدث خطأ في الاتصال بالخادم';
            return new Error(message);
        }
        return error instanceof Error ? error : new Error('خطأ غير معروف');
    }
}

export const apiClient = new ApiClient();
