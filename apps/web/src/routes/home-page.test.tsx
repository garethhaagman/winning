import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HomePageView } from './home-page'

describe('HomePage', () => {
  it('renders an empty page shell', () => {
    const { container } = render(<HomePageView />)

    expect(container.firstChild).toBeEmptyDOMElement()
  })
})
