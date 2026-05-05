import { useState, useCallback } from 'react';
import { apiClient } from '../services/api';
import type {
    RecommendationResponse,
    Product,
    UserBehavior,
    SystemStats,
    SystemHealth,
    ComparisonResponse,
} from '../types';

// Hook for loading recommendations
export const useRecommendations = () => {
    const [data, setData] = useState<RecommendationResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(
        async (userId: number, topK: number = 5, includeStats: boolean = false) => {
            setIsLoading(true);
            setError(null);
            try {
                const result = await apiClient.getRecommendations(userId, topK, includeStats);
                setData(result);
                return result;
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'خطأ في جلب التوصيات';
                setError(errorMessage);
                throw err;
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    return { data, isLoading, error, fetch };
};

// Hook for loading product info
export const useProductInfo = () => {
    const [data, setData] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async (productId: number) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await apiClient.getProductInfo(productId);
            setData(result);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'خطأ في جلب معلومات المنتج';
            setError(errorMessage);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { data, isLoading, error, fetch };
};

// Hook for comparing products
export const useCompareProducts = () => {
    const [data, setData] = useState<ComparisonResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async (productIds: number[]) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await apiClient.compareProducts(productIds);
            setData(result);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'خطأ في مقارنة المنتجات';
            setError(errorMessage);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { data, isLoading, error, fetch };
};

// Hook for user behavior
export const useUserBehavior = () => {
    const [data, setData] = useState<UserBehavior | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async (userId: number) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await apiClient.getUserBehavior(userId);
            setData(result);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'خطأ في جلب سلوك المستخدم';
            setError(errorMessage);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { data, isLoading, error, fetch };
};

// Hook for system stats
export const useSystemStats = () => {
    const [data, setData] = useState<SystemStats | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await apiClient.getSystemStats();
            setData(result);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'خطأ في جلب إحصائيات النظام';
            setError(errorMessage);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { data, isLoading, error, fetch };
};

// Hook for system health
export const useSystemHealth = () => {
    const [data, setData] = useState<SystemHealth | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await apiClient.getSystemHealth();
            setData(result);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'خطأ في التحقق من صحة النظام';
            setError(errorMessage);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { data, isLoading, error, fetch };
};
