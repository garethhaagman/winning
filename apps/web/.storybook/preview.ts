import type { Preview } from '@storybook/react-vite'

import '../src/index.css'

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: 'page',
      values: [
        {
          name: 'page',
          value: '#0c0a09',
        },
      ],
    },
    layout: 'centered',
  },
}

export default preview
