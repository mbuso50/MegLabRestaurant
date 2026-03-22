// babel.config.js
module.exports = function (api) {
    api.cache(true);
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            [
                'module-resolver',
                {
                    root: ['./'],
                    alias: {
                        '@': './',
                        '@components': './app/components',
                        '@screens': './app/screens',
                        '@types': './app/types',
                        '@context': './app/context',
                        '@hooks': './app/hooks',
                        '@config': './app/config',
                        '@validation': './app/validation',
                        '@utils': './app/utils',
                    },
                },
            ],
            'react-native-reanimated/plugin',
            // Add this plugin for environment variables
            ['module:react-native-dotenv', {
                moduleName: '@env',
                path: '.env',
                blacklist: null,
                whitelist: null,
                safe: false,
                allowUndefined: true,
            }],
        ],
    };
};