export const formatPrice = (price: number, includeSymbol: boolean = true): string => {
    const formatted = price.toFixed(2);
    return includeSymbol ? `R${formatted}` : formatted;
};

export const formatDate = (date: string | Date, includeTime: boolean = true): string => {
    if (!date) return 'N/A';

    const d = new Date(date);

    if (isNaN(d.getTime())) return 'Invalid date';

    const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(includeTime && {
            hour: '2-digit',
            minute: '2-digit',
        }),
    };

    return d.toLocaleString('en-ZA', options);
};

export const formatTime = (date: string | Date): string => {
    if (!date) return 'N/A';

    const d = new Date(date);

    if (isNaN(d.getTime())) return 'Invalid time';

    return d.toLocaleTimeString('en-ZA', {
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const formatOrderStatus = (status: string): string => {
    if (!status) return 'Unknown';

    return status
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

export const formatPaymentStatus = (status: string): string => {
    if (!status) return 'Pending';

    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

export const formatPhoneNumber = (phone: string): string => {
    if (!phone) return 'Not provided';

    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.startsWith('27') && cleaned.length === 11) {
        return `+27 ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`;
    }

    return phone;
};

export const formatAddress = (address: any): string => {
    if (!address) return 'No address provided';

    if (typeof address === 'string') {
        return address;
    }

    const parts = [
        address.street,
        address.suburb,
        address.city,
        address.province,
        address.postalCode,
        address.country,
    ].filter(part => part && part.trim() !== '');

    return parts.join(', ');
};

export const truncateText = (text: string, maxLength: number = 50): string => {
    if (!text) return '';

    if (text.length <= maxLength) {
        return text;
    }

    return text.substring(0, maxLength) + '...';
};

export const formatQuantity = (quantity: number, itemName: string): string => {
    if (quantity === 1) {
        return `${quantity} ${itemName}`;
    }

    const pluralMap: Record<string, string> = {
        'item': 'items',
        'dish': 'dishes',
        'piece': 'pieces',
        'portion': 'portions',
        'serving': 'servings',
        'unit': 'units',
    };

    const plural = pluralMap[itemName.toLowerCase()] || `${itemName}s`;
    return `${quantity} ${plural}`;
};

export const formatETA = (orderDate: string | Date, preparationTime: number = 30): string => {
    if (!orderDate) return 'N/A';

    const orderTime = new Date(orderDate);

    if (isNaN(orderTime.getTime())) return 'Invalid date';

    const estimatedTime = new Date(orderTime.getTime() + preparationTime * 60000);

    const now = new Date();
    const diffMinutes = Math.floor((estimatedTime.getTime() - now.getTime()) / 60000);

    if (diffMinutes <= 0) {
        return 'Delivered';
    } else if (diffMinutes < 60) {
        return `${diffMinutes} min`;
    } else {
        const hours = Math.floor(diffMinutes / 60);
        const minutes = diffMinutes % 60;
        return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    }
};