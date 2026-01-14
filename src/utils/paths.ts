type PathConfig = {
    types: string;
    components: string;
    context: string;
    hooks: string;
    config: string;
    validation: string;
    utils: string;
    screens: {
        auth: string;
        user: string;
        orders: string;
        admin: string;
        shared: string;
    };
};

export const paths: PathConfig = {
    types: '@/src/types',
    components: '@/src/components',
    context: '@/src/context',
    hooks: '@/src/hooks',
    config: '@/src/config',
    validation: '@/src/validation',
    utils: '@/src/utils',
    screens: {
        auth: '@/app/(auth)',
        user: '@/app/(user)',
        orders: '@/app/(orders)',
        admin: '@/app/(admin)',
        shared: '@/app/(shared)',
    },
} as const;

export function getPath<T extends keyof PathConfig>(key: T): PathConfig[T] {
    return paths[key];
}

export function getScreenPath(folder: keyof PathConfig['screens']): string {
    return paths.screens[folder];
}