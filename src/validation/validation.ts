export interface ValidationResult<T> {
    isValid: boolean;
    data?: T;
    errors?: Record<string, string>;
}

export const ValidationHelpers = {
    isEmpty: (value: any): boolean => {
        if (value === null || value === undefined) return true;
        if (typeof value === 'string') return value.trim().length === 0;
        if (Array.isArray(value)) return value.length === 0;
        if (typeof value === 'object') return Object.keys(value).length === 0;
        return false;
    },

    isNumber: (value: any): boolean => {
        if (typeof value === 'number') return !isNaN(value);
        if (typeof value === 'string') {
            const num = Number(value);
            return !isNaN(num) && isFinite(num);
        }
        return false;
    },

    isInteger: (value: any): boolean => {
        if (!ValidationHelpers.isNumber(value)) return false;
        const num = Number(value);
        return Number.isInteger(num);
    },

    isInRange: (value: number, min: number, max: number): boolean => {
        return value >= min && value <= max;
    },

    matchesPattern: (value: string, pattern: RegExp): boolean => {
        return pattern.test(value);
    },

    sanitize: (value: string): string => {
        return value
            .trim()
            .replace(/[<>]/g, '')
            .replace(/\s+/g, ' ')
            .replace(/[\\"']/g, '\\$&');
    },

    formatCurrency: (amount: number): string => {
        return new Intl.NumberFormat('en-ZA', {
            style: 'currency',
            currency: 'ZAR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    },

    formatDate: (date: Date | string): string => {
        const d = typeof date === 'string' ? new Date(date) : date;
        return new Intl.DateTimeFormat('en-ZA', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(d);
    },

    calculateAgeFromID: (idNumber: string): number | null => {
        if (!/^\d{13}$/.test(idNumber)) return null;

        const year = parseInt(idNumber.substring(0, 2));
        const month = parseInt(idNumber.substring(2, 4));
        const day = parseInt(idNumber.substring(4, 6));

        const currentYear = new Date().getFullYear();
        const currentYearLastTwo = currentYear % 100;
        const century = year <= currentYearLastTwo ? 2000 : 1900;

        const birthYear = century + year;
        const birthDate = new Date(birthYear, month - 1, day);

        if (isNaN(birthDate.getTime())) return null;

        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        return age;
    },

    validateSAID: (idNumber: string): boolean => {
        if (!/^\d{13}$/.test(idNumber)) return false;

        const digits = idNumber.split('').map(Number);
        let sum = 0;

        for (let i = 0; i < 12; i++) {
            let digit = digits[i];
            if (i % 2 === 0) {
                digit *= 2;
                if (digit > 9) digit -= 9;
            }
            sum += digit;
        }

        const checkDigit = (10 - (sum % 10)) % 10;
        return checkDigit === digits[12];
    },
};