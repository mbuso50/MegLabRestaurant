import { AuthService } from './AuthService';
import { MenuService } from './menuService';
import { OrderService } from './orderService';
import { UserService } from './userService';
import { CartService } from './CartService';
import { StorageService } from './StorageService';

export class ServiceFactory {
    private static instances: Map<string, any> = new Map();

    static getAuthService(): AuthService {
        if (!this.instances.has('auth')) {
            this.instances.set('auth', new AuthService());
        }
        return this.instances.get('auth');
    }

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

    static getCartService(): CartService {
        if (!this.instances.has('cart')) {
            this.instances.set('cart', new CartService());
        }
        return this.instances.get('cart');
    }

    static getStorageService(): StorageService {
        if (!this.instances.has('storage')) {
            this.instances.set('storage', StorageService.getInstance());
        }
        return this.instances.get('storage');
    }

    static clearAll(): void {
        this.instances.clear();
    }
}