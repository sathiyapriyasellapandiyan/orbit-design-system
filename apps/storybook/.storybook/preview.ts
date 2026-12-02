import type { Preview } from '@storybook/react-vite';
import '@orbit-ds/tokens/tokens.css';

const preview: Preview = {
  parameters: {
    controls: { expanded: true },
    a11y: {
      // Fail the accessibility panel / test runner on violations instead of only reporting them.
      test: 'error'
    }
  }
};

export default preview;
