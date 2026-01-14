
export const CURRENCY_CONFIG = {
    currency: 'ZAR',
    symbol: 'R',
    decimalPlaces: 2,
    taxRate: 0.15,
    deliveryFee: 50,
} as const;

export const formatZAR = (amount: number): string => {
    return `${CURRENCY_CONFIG.symbol} ${amount.toFixed(CURRENCY_CONFIG.decimalPlaces)}`;
};

export const formatZARWithCommas = (amount: number): string => {
    return `${CURRENCY_CONFIG.symbol} ${amount
        .toFixed(CURRENCY_CONFIG.decimalPlaces)
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

export const calculateTax = (subtotal: number): number => {
    return parseFloat((subtotal * CURRENCY_CONFIG.taxRate).toFixed(CURRENCY_CONFIG.decimalPlaces));
};

export const calculateOrderTotal = (
    subtotal: number,
    deliveryFee: number = CURRENCY_CONFIG.deliveryFee
): {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    total: number;
    formatted: {
        subtotal: string;
        tax: string;
        deliveryFee: string;
        total: string;
    };
} => {
    const tax = calculateTax(subtotal);
    const total = subtotal + tax + deliveryFee;

    return {
        subtotal,
        tax,
        deliveryFee,
        total,
        formatted: {
            subtotal: formatZARWithCommas(subtotal),
            tax: formatZARWithCommas(tax),
            deliveryFee: formatZARWithCommas(deliveryFee),
            total: formatZARWithCommas(total),
        }
    };
};

export const calculateCartTotal = (
    items: Array<{ price: number; quantity: number }>,
    couponDiscount: number = 0
): {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    discount: number;
    total: number;
    formatted: {
        subtotal: string;
        tax: string;
        deliveryFee: string;
        discount: string;
        total: string;
    };
} => {
    const subtotal = items.reduce((sum, item) =>
        sum + (item.price * item.quantity), 0);

    const tax = calculateTax(subtotal);
    const deliveryFee = CURRENCY_CONFIG.deliveryFee;
    const discount = Math.min(couponDiscount, subtotal);
    const total = subtotal + tax + deliveryFee - discount;

    return {
        subtotal,
        tax,
        deliveryFee,
        discount,
        total,
        formatted: {
            subtotal: formatZARWithCommas(subtotal),
            tax: formatZARWithCommas(tax),
            deliveryFee: formatZARWithCommas(deliveryFee),
            discount: formatZARWithCommas(discount),
            total: formatZARWithCommas(total),
        }
    };
};

export default {
    CURRENCY_CONFIG,
    formatZAR,
    formatZARWithCommas,
    calculateTax,
    calculateOrderTotal,
    calculateCartTotal,
};