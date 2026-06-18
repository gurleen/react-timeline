import type { Preview } from '@storybook/react';
import '@blueprintjs/core/lib/css/blueprint.css';
import '@blueprintjs/icons/lib/css/blueprint-icons.css';
// CSS modules are handled by Vite dev server directly from src/

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: 'dark',
      values: [
        { name: 'dark', value: '#1c2127' },
        { name: 'light', value: '#f6f7f8' },
        { name: 'mid', value: '#2d3748' },
      ],
    },
    layout: 'fullscreen',
  },
};

export default preview;
