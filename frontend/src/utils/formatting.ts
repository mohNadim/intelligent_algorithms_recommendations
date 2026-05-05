// Format price to currency
export const formatPrice = (price: number, locale: string = 'ar-SA'): string => {
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'SAR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(price);
};

// Format number with commas
export const formatNumber = (num: number): string => {
    return num.toLocaleString('ar-SA');
};

// Truncate text
export const truncateText = (text: string, length: number): string => {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

// Get category color
export const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
        Electronics: 'bg-blue-500',
        'Home Appliances': 'bg-purple-500',
        Toys: 'bg-pink-500',
        Books: 'bg-green-500',
        Clothes: 'bg-yellow-500',
        Sports: 'bg-red-500',
        Perfumes: 'bg-rose-500',
    };
    return colors[category] || 'bg-gray-500';
};

// Get category Arabic name
export const getCategoryArabic = (category: string): string => {
    const arabicNames: { [key: string]: string } = {
        Electronics: 'إلكترونيات',
        'Home Appliances': 'أجهزة منزلية',
        Toys: 'ألعاب',
        Books: 'كتب',
        Clothes: 'ملابس',
        Sports: 'رياضة',
        Perfumes: 'عطور',
    };
    return arabicNames[category] || category;
};

// Validate user ID
export const validateUserId = (userId: number): boolean => {
    return userId >= 1 && userId <= 1000;
};

// Validate product ID
export const validateProductId = (productId: number): boolean => {
    return productId >= 1 && productId <= 500;
};
