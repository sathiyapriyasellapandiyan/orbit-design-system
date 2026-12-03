import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(ts|tsx)'],
  // storybook-addon-pseudo-states: shows :hover / :active / :focus-visible without a mouse,
  // so Storybook can display Figma's State variants side by side.
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', 'storybook-addon-pseudo-states'],
  framework: {
    name: '@storybook/react-vite',
    options: {}
  },
  typescript: {
    reactDocgen: 'react-docgen-typescript'
  },
  core: {
    // Do not send usage data from this project.
    disableTelemetry: true
  }
};

export default config;
