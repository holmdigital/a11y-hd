import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
    stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
    addons: [
        "@storybook/addon-a11y",
    ],
    framework: {
        name: "@storybook/react-vite",
        options: {},
    },
    docs: {},
    // Storybook 11 läser props med sin docgen-server (TypeScript-API:t), som ersätter
    // typescript.reactDocgen. Den gamla inställningen är föråldrad och skulle kräva
    // react-docgen-typescript och vite-plugin-react-docgen-typescript som egna beroenden.
};
export default config;
