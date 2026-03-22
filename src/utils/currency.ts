// src/utils/currency.ts

// RSA Currency Configuration
export const CURRENCY_CONFIG = {
    currency: 'ZAR',
    symbol: 'R',
    decimalPlaces: 2,
    taxRate: 0.15, // 15% VAT for South Africa
    deliveryFee: 50, // Default delivery fee in ZAR
    serviceFee: 10, // Service fee percentage
} as const;

// RSA provinces for address calculations (if needed)
export const RSA_PROVINCES = [
    'Gauteng',
    'Western Cape',
    'KwaZulu-Natal',
    'Eastern Cape',
    'Limpopo',
    'Mpumalanga',
    'North West',
    'Free State',
    'Northern Cape'
] as const;

// Calculate tax (VAT) for RSA
export const calculateTax = (subtotal: number): number => {
    return parseFloat((subtotal * CURRENCY_CONFIG.taxRate).toFixed(CURRENCY_CONFIG.decimalPlaces));
};

// Calculate service fee
export const calculateServiceFee = (subtotal: number): number => {
    return parseFloat((subtotal * (CURRENCY_CONFIG.serviceFee / 100)).toFixed(CURRENCY_CONFIG.decimalPlaces));
};

// Calculate total for an order (RSA specific)
export const calculateOrderTotal = (
    subtotal: number,
    options: {
        deliveryFee?: number;
        includeServiceFee?: boolean;
        discount?: number;
    } = {}
) => {
    const deliveryFee = options.deliveryFee ?? CURRENCY_CONFIG.deliveryFee;
    const discount = options.discount ?? 0;
    const includeServiceFee = options.includeServiceFee ?? false;

    const serviceFee = includeServiceFee ? calculateServiceFee(subtotal) : 0;
    const tax = calculateTax(subtotal - discount + serviceFee);
    const total = subtotal - discount + serviceFee + tax + deliveryFee;

    return {
        subtotal,
        serviceFee,
        tax,
        deliveryFee,
        discount,
        total,
        formatted: {
            subtotal: formatCurrency(subtotal),
            serviceFee: formatCurrency(serviceFee),
            tax: formatCurrency(tax),
            deliveryFee: formatCurrency(deliveryFee),
            discount: formatCurrency(discount),
            total: formatCurrency(total),
        }
    };
};

// Calculate cart total (RSA specific)
export const calculateCartTotal = (
    items: Array<{ price: number; quantity: number }>,
    options: {
        couponDiscount?: number;
        deliveryFee?: number;
        includeServiceFee?: boolean;
    } = {}
) => {
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const couponDiscount = options.couponDiscount ?? 0;
    const deliveryFee = options.deliveryFee ?? CURRENCY_CONFIG.deliveryFee;
    const includeServiceFee = options.includeServiceFee ?? false;

    return calculateOrderTotal(subtotal, {
        deliveryFee,
        includeServiceFee,
        discount: couponDiscount
    });
};

// Format currency for display (RSA specific)
export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-ZA', {
        style: 'currency',
        currency: 'ZAR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
};

// Parse currency string to number
export const parseCurrency = (currencyString: string): number => {
    // Remove all non-numeric characters except decimal point
    const numericString = currencyString.replace(/[^\d.-]/g, '');
    return parseFloat(numericString) || 0;
};