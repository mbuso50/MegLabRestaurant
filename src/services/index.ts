import { MenuService } from './menuService';
import { OrderService } from './orderService';
import { UserService } from './UserService';

export class ServiceFactory {
    private static instances: Map<string, any> = new Map();

    static getMenuService(): MenuService {
        if (!this.instances.has('menu')) {
            this.instances.set('menu', new MenuService());
        }
        return this.instances.get('menu');
    }

    static getOrderService(): OrderService {
        if (!this.instances.has('order')) {
            this.instances.set('order', new OrderService());
        }
        return this.instances.get('order');
    }

    static getUserService(): UserService {
        if (!this.instances.has('user')) {
            this.instances.set('user', new UserService());
        }
        return this.instances.get('user');
    }
}

export { MenuService } from './menuService';
export { OrderService } from './orderService';
export { UserService } from './UserService';
export { CurrencyService } from './CurrencyService';
export { CartService } from './CartService';
export { AuthService } from './AuthService';