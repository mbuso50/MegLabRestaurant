# MegLab Restaurant Mobile Application

##  Project Overview

MegLab Restaurant is a modern mobile food ordering and restaurant management application built with React Native (Expo) and Firebase. The app provides a seamless experience for customers to browse menus, place orders, track deliveries, and for restaurant staff to manage operations efficiently.

##  Architecture

### Tech Stack
- **Frontend**: React Native with Expo
- **Navigation**: Expo Router (File-based routing)
- **Backend**: Firebase (Firestore Database, Authentication, Storage)
- **State Management**: React Context + Custom Hooks
- **TypeScript**: Full type safety
- **Styling**: React Native StyleSheet with responsive design

### Project Structure
```
MegLabRestaurant/
├── app/                    # Expo Router screens
│   ├── (auth)/           # Authentication screens
│   ├── (user)/           # Customer screens
│   ├── (admin)/          # Admin management screens
│   ├── (orders)/         # Order-related screens
│   └── (shared)/         # Shared components/screens
├── src/
│   ├── components/       # Reusable UI components
│   ├── config/          # Firebase and API configuration
│   ├── context/         # React Context providers
│   ├── hooks/           # Custom React hooks
│   ├── services/        # Business logic and API services
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── validation/      # Form validation logic
├── assets/              # Images, fonts, icons
└── ...
```

##  Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Expo CLI
- Firebase account

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd MegLabRestaurant
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
```

3. **Set up environment variables**
Create a `.env` file in the root directory:
```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

4. **Set up Firebase**
- Create a Firebase project
- Enable Authentication (Email/Password)
- Enable Firestore Database
- Create collections: `users`, `menuItems`, `orders`
- Download `serviceAccountKey.json` and place in project root

5. **Run the application**
```bash
# Development mode
npm start
# or
yarn start

# iOS (requires macOS)
npm run ios

# Android
npm run android



##  Key Features

### Customer Features
- **User Authentication**: Register, login, password reset
- **Menu Browsing**: Browse categories, view item details
- **Shopping Cart**: Add/remove items, customize orders
- **Order Placement**: Secure checkout with multiple payment options
- **Order Tracking**: Real-time order status updates
- **Order History**: View past orders and receipts
- **User Profile**: Manage personal information and addresses

### Admin Features
- **Dashboard**: Overview of restaurant performance
- **Menu Management**: Add/edit/delete menu items
- **Order Management**: Process and update order status
- **Analytics**: Sales reports and customer insights
- **Notifications**: Send updates to customers

### Staff Features
- **Order Processing**: View and prepare orders
- **Delivery Management**: Track delivery status
- **Inventory Management**: Monitor stock levels

##  Core Architecture

### Service Layer Pattern
The application follows a clean architecture with a dedicated service layer:

```typescript
// Example service usage
import { ServiceFactory } from '@/services';

const menuService = ServiceFactory.getMenuService();
const items = await menuService.getByCategory('pizza');
```

### Hook-based State Management
Custom hooks provide reusable state logic:

```typescript
import { useMenu, useCart, useAuth } from '@/hooks';

const { menuItems } = useMenu();
const { addToCart } = useCart();
const { user } = useAuth();
```

### Validation System
Centralized validation with type safety:

```typescript
import { validateRegister, validateOrder } from '@/validation';

const registerValidation = validateRegister(formData);
if (registerValidation.isValid) {
  // Proceed with registration
}
```

##  File Structure Details

### Services (`src/services/`)
- `AuthService.ts`: Authentication and user management
- `MenuService.ts`: Menu item operations
- `OrderService.ts`: Order processing
- `CartService.ts`: Shopping cart operations
- `BaseFirestoreService.ts`: Base CRUD operations
- `ServiceFactory.ts`: Service instance management

### Hooks (`src/hooks/`)
- `useAuth.ts`: Authentication state and methods
- `useMenu.ts`: Menu data and operations
- `useCart.ts`: Shopping cart state
- `useOrders.ts`: Order data and processing
- `useSafeFetch.ts`: Safe API call handling
- `useResponsiveStyles.ts`: Responsive design utilities

### Types (`src/types/`)
- `common.ts`: Shared types and enums
- `auth.ts`: Authentication types
- `menu.ts`: Menu-related types
- `order.ts`: Order-related types
- `cart.ts`: Shopping cart types
- `user.ts`: User profile types
- `navigation.ts`: Navigation type definitions

### Validation (`src/validation/`)
- `core.ts`: Base validation utilities
- `auth.ts`: Authentication validation
- `menu.ts`: Menu item validation
- `order.ts`: Order validation
- `address.ts`: Address validation
- `payment.ts`: Payment validation

## 🔌 Firebase Configuration

### Collections Structure
```
users/              # User profiles
  └── {userId}
menuItems/          # Menu items
  └── {itemId}
orders/             # Customer orders
  └── {orderId}
categories/         # Menu categories
  └── {categoryId}
analytics/          # Business analytics
  └── {date}
```

### Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Public can read menu items
    match /menuItems/{itemId} {
      allow read: if true;
      allow write: if request.auth != null && isAdmin(request.auth.uid);
    }
    
    // Order rules
    match /orders/{orderId} {
      allow read: if request.auth != null && 
        (resource.data.userId == request.auth.uid || isAdmin(request.auth.uid));
      allow create: if request.auth != null;
      allow update: if request.auth != null && isAdmin(request.auth.uid);
    }
  }
}
```

##  UI/UX Design

### Color Scheme
```typescript
const colors = {
  primary: {
    orange: '#ec7f13',
    orangeDark: '#d66c0a',
    orangeLight: '#f5a142',
  },
  neutral: {
    background: '#221910',
    surface: '#2C241B',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#b9ab9d',
  }
};
```

### Responsive Design
The app uses a responsive design system that adapts to different screen sizes:

```typescript
import { useResponsiveStyles } from '@/hooks';

const styles = useResponsiveStyles(utils => ({
  container: {
    padding: utils.scale(16),
    marginHorizontal: utils.isTablet ? 40 : 16,
  }
}));
```

##  Security Features

### Authentication
- Email/password authentication with Firebase Auth
- Secure password validation
- Session management with token refresh
- Protected routes based on user roles

### Data Validation
- Input sanitization on all forms
- Server-side validation
- Type safety with TypeScript
- SQL injection prevention (Firestore sanitized)

### Payment Processing
- Secure payment gateway integration
- PCI compliance through third-party providers
- No sensitive data stored locally

##  Screens

### Authentication Flow
1. Welcome Screen → Login/Register → Forgot Password → Home

### Customer Flow
1. Home → Menu → Item Details → Cart → Checkout → Order Confirmation → Tracking

### Admin Flow
1. Admin Login → Dashboard → (Menu Management | Order Management | Analytics)

##  Testing

### Running Tests
```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Type checking
npm run type-check
```

### Test Structure
```
__tests__/
├── components/     # Component tests
├── hooks/         # Hook tests
├── services/      # Service tests
└── utils/         # Utility tests
```

## 📦 Deployment

### Build Commands
```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Build for web
expo export:web
```

### Environment Setup
1. **Development**: `.env.development`
2. **Staging**: `.env.staging`
3. **Production**: `.env.production`

### App Store Requirements
- iOS: Requires Apple Developer account
- Android: Requires Google Play Console account
- Web: Deploy to hosting service (Vercel, Netlify, Firebase Hosting)

##  Troubleshooting

### Common Issues

1. **Firebase Connection Errors**
   - Verify API keys in `.env`
   - Check internet connection
   - Verify Firebase project settings

2. **Build Failures**
   - Clear cache: `expo start -c`
   - Delete node_modules and reinstall
   - Check Expo SDK version compatibility

3. **Authentication Issues**
   - Verify Firebase Auth is enabled
   - Check email verification requirements
   - Confirm user exists in Firestore

### Debugging
```bash
# Enable debug logging
EXPO_DEBUG=true npm start

# View logs
expo logs
```

##  API Documentation

### Endpoints
- `GET /api/menu` - Get all menu items
- `GET /api/menu/:category` - Get menu items by category
- `POST /api/orders` - Create new order
- `GET /api/orders/:userId` - Get user orders
- `PUT /api/orders/:orderId` - Update order status

### Authentication
Include Bearer token in headers:
```http
Authorization: Bearer {token}
```

##  Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to the branch
5. Open a Pull Request

### Code Style
- Use TypeScript strict mode
- Follow React Native best practices
- Write meaningful commit messages
- Add tests for new features


## Support

For support, contact:
- Email: mbuso.mulaudzi50@gmail.com
- Phone: +27 83 814 4071

---

**Last Updated**: October 2024  
**Version**: 1.0.0  
**Minimum OS**: iOS 13+ / Android 8+  
**Expo SDK**: 49+