// src/validation/core.ts
export type ValidationRule<T = any> = (value: any, data?: T) => string | null;
export type ValidationRules<T = any> = Partial<Record<keyof T, ValidationRule<T>>>;

export interface ValidationResult<T> {
    isValid: boolean;
    errors: Partial<Record<keyof T, string>>;
    data?: T;
}

export class Validator<T = any> {
    constructor(private rules: ValidationRules<T>) { }

    validate(data: T): ValidationResult<T> {
        const errors: Partial<Record<keyof T, string>> = {};

        for (const key in this.rules) {
            if (this.rules.hasOwnProperty(key)) {
                const rule = this.rules[key];
                if (rule) {
                    const value = data[key as keyof T];
                    const error = rule(value, data);

                    if (error) {
                        errors[key as keyof T] = error;
                    }
                }
            }
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors,
            data
        };
    }
}

export class StringValidators {
    static required(value: string, fieldName: string): string | null {
        if (!value?.trim()) return `${fieldName} is required`;
        return null;
    }

    static minLength(value: string, min: number, fieldName: string): string | null {
        if (!value?.trim()) return `${fieldName} is required`;
        if (value.length < min) return `${fieldName} must be at least ${min} characters`;
        return null;
    }

    static maxLength(value: string, max: number, fieldName: string): string | null {
        if (value && value.length > max) return `${fieldName} cannot exceed ${max} characters`;
        return null;
    }

    static email(value: string): string | null {
        if (!value?.trim()) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        return null;
    }
}

export class NumberValidators {
    static required(value: number, fieldName: string): string | null {
        if (value == null || isNaN(value)) return `${fieldName} is required`;
        return null;
    }

    static min(value: number, min: number, fieldName: string): string | null {
        if (value < min) return `${fieldName} must be at least ${min}`;
        return null;
    }

    static max(value: number, max: number, fieldName: string): string | null {
        if (value > max) return `${fieldName} cannot exceed ${max}`;
        return null;
    }
}

export class ArrayValidators {
    static required<T>(value: T[], fieldName: string): string | null {
        if (!value || !Array.isArray(value) || value.length === 0) {
            return `${fieldName} is required`;
        }
        return null;
    }

    static minLength<T>(value: T[], min: number, fieldName: string): string | null {
        if (!value || !Array.isArray(value) || value.length < min) {
            return `${fieldName} must have at least ${min} items`;
        }
        return null;
    }

    static maxLength<T>(value: T[], max: number, fieldName: string): string | null {
        if (value && value.length > max) {
            return `${fieldName} cannot have more than ${max} items`;
        }
        return null;
    }
}

export class CommonValidators {
    static email(value: string): string | null {
        if (!value?.trim()) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address';
        return null;
    }

    static phone(value: string): string | null {
        if (!value?.trim()) return 'Phone number is required';
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]+$/;
        if (!phoneRegex.test(value)) return 'Please enter a valid phone number';
        return null;
    }

    static idNumber(value: string): string | null {
        if (value && value.trim()) {
            // South African ID number validation (simplified)
            const idRegex = /^[0-9]{13}$/;
            if (!idRegex.test(value.replace(/\s/g, ''))) {
                return 'Please enter a valid 13-digit South African ID number';
            }
        }
        return null;
    }
}