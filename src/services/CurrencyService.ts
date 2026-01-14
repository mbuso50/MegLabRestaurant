export class CurrencyService {
    static readonly CURRENCY = 'ZAR';
    static readonly SYMBOL = 'R';
    static readonly TAX_RATE = 0.15;
    static readonly DECIMAL_PLACES = 2;

    static format(amount: number, includeSymbol: boolean = true): string {
        const formatted = amount.toFixed(this.DECIMAL_PLACES);
        return includeSymbol ? `${this.SYMBOL}${formatted}` : formatted;
    }

    static formatWithCommas(amount: number): string {
        return `${this.SYMBOL} ${amount
            .toFixed(this.DECIMAL_PLACES)
            .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
    }

    static calculateTax(subtotal: number): number {
        return parseFloat((subtotal * this.TAX_RATE).toFixed(this.DECIMAL_PLACES));
    }
}