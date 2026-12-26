import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { lowLungeHamstring } from '../exercises/data/low-lunge-hamstring'
import { warriorTwo } from '../exercises/data/warrior-two'
import type { Pose } from '../exercises/types'
import { Figure } from './Figure'
import { PoseStrip, PoseStripIfShown, PosesToggle } from './PoseStrip'
import { PosesPrefContext } from './poses'
import { FigureStyleContext } from './style'

const spec = warriorTwo.standard.figure
const isDoodle = (c: HTMLElement) =>
  c.querySelector('figure')!.classList.contains('fm-figure--doodle')

describe('Figure style', () => {
  it('draws Classic by default', () => {
    const { container } = render(<Figure spec={spec} thumbnail />)
    expect(isDoodle(container)).toBe(false)
  })

  it('draws Doodle when the context says so', () => {
    const { container } = render(
      <FigureStyleContext.Provider value="doodle">
        <Figure spec={spec} thumbnail />
      </FigureStyleContext.Provider>,
    )
    expect(isDoodle(container)).toBe(true)
  })

  it('lets the figureStyle prop override the context', () => {
    const { container } = render(
      <FigureStyleContext.Provider value="doodle">
        <Figure spec={spec} thumbnail figureStyle="classic" />
      </FigureStyleContext.Provider>,
    )
    expect(isDoodle(container)).toBe(false)
  })

  it('keeps the same screen-reader description in both styles', () => {
    const label = (style: 'classic' | 'doodle') =>
      render(<Figure spec={spec} figureStyle={style} still={0} />)
        .container.querySelector('svg[role="img"]')!
        .getAttribute('aria-label')
    expect(label('doodle')).toBe(spec.alt)
    expect(label('classic')).toBe(spec.alt)
  })
})

describe('Figure caption (011)', () => {
  it('always keeps the caption row in a full figure, even without a label', () => {
    const withLabel = render(<Figure spec={spec} still={0} />).container
    expect(withLabel.querySelector('figcaption')?.textContent).toContain(spec.labels[0])
    const noLabels = { ...spec, labels: spec.labels.map(() => '') }
    const empty = render(<Figure spec={noLabels} still={0} />).container
    const caption = empty.querySelector('figcaption')
    expect(caption).not.toBeNull()
    expect(caption).toHaveAttribute('aria-hidden', 'true')
  })

  it('has no caption in a thumbnail', () => {
    const { container } = render(<Figure spec={spec} thumbnail />)
    expect(container.querySelector('figcaption')).toBeNull()
  })
})

describe('Pose strip (011 US6)', () => {
  it('draws each key pose numbered, with the move that starts there', () => {
    render(<PoseStrip spec={spec} />)
    const poses = screen.getAllByRole('listitem')
    expect(poses).toHaveLength(spec.keyframes.length)
    poses.forEach((pose, i) => {
      expect(pose).toHaveAccessibleName(`Pose ${i + 1} of ${spec.keyframes.length}`)
      expect(pose).toHaveTextContent(spec.labels[i])
    })
    // The whole-movement description isn't repeated for every pose.
    expect(screen.queryAllByRole('img')).toHaveLength(0)
  })

  it('is hidden by default; the toggle saves the choice', async () => {
    const user = userEvent.setup()
    render(
      <>
        <PosesToggle />
        <PoseStripIfShown spec={spec} />
      </>,
    )
    expect(screen.queryByRole('list', { name: 'Key poses' })).not.toBeInTheDocument()
    const setShow = vi.fn()
    render(
      <PosesPrefContext.Provider value={{ show: false, setShow }}>
        <PosesToggle />
      </PosesPrefContext.Provider>,
    )
    await user.click(screen.getAllByRole('button', { name: 'Show poses' })[1])
    expect(setShow).toHaveBeenCalledWith(true)
  })

  it('shows the strip when the person has it on', () => {
    render(
      <PosesPrefContext.Provider value={{ show: true, setShow: () => {} }}>
        <PosesToggle />
        <PoseStripIfShown spec={spec} />
      </PosesPrefContext.Provider>,
    )
    expect(screen.getByRole('list', { name: 'Key poses' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide poses' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('Figure: kettlebell (012)', () => {
  const withBell = { ...spec, props: { bell: { hand: 'both', hang: 'down' } } } as typeof spec
  // Behind the body in side view only: in front view F is the figure's left hand (016).
  const farBell = {
    ...spec,
    view: 'side',
    props: { bell: { hand: 'F', hang: 'arm' } },
  } as typeof spec

  it('draws no bell unless the figure has one', () => {
    const { container } = render(<Figure spec={spec} still={0} />)
    expect(container.querySelector('.fm-bell')).toBeNull()
  })

  it('draws the bell in both styles, in thumbnails and in the pose strip', () => {
    for (const style of ['classic', 'doodle'] as const) {
      const full = render(<Figure spec={withBell} figureStyle={style} still={0} />)
      expect(full.container.querySelectorAll('.fm-bell')).toHaveLength(1)
      full.unmount()
      const thumb = render(<Figure spec={withBell} figureStyle={style} thumbnail />)
      expect(thumb.container.querySelectorAll('.fm-bell')).toHaveLength(1)
      thumb.unmount()
      const framed = render(<Figure spec={withBell} figureStyle={style} frame={1} />)
      expect(framed.container.querySelectorAll('.fm-bell')).toHaveLength(1)
      framed.unmount()
    }
  })

  it('moves the bell with the hands from one pose to the next', () => {
    const at = (i: number) => {
      const { container, unmount } = render(<Figure spec={withBell} still={i} />)
      const c = container.querySelector('.fm-bell circle:last-child')!
      const point = [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]
      unmount()
      return point
    }
    expect(at(0)).not.toEqual(at(1))
  })

  it('puts the far hand’s bell behind the body and the others in front', () => {
    const order = (s: typeof spec) => {
      const { container, unmount } = render(<Figure spec={s} still={0} />)
      const nodes = [...container.querySelectorAll('svg > *')]
      const bellIndex = nodes.findIndex((n) => n.classList.contains('fm-bell'))
      const bodyIndex = nodes.findIndex((n) => n.querySelector('line, path[stroke-width]'))
      unmount()
      return { bellIndex, bodyIndex }
    }
    const far = order(farBell)
    const both = order(withBell)
    expect(far.bellIndex).toBeGreaterThan(-1)
    expect(far.bellIndex).toBeLessThan(far.bodyIndex)
    expect(both.bellIndex).toBeGreaterThan(both.bodyIndex)
  })

  it('draws a passed bell in front or behind the body as its key pose says (016)', () => {
    const passed = {
      ...spec,
      props: { bell: { hand: 'N', hang: 'down', at: ['N', 'back'] } },
    } as typeof spec
    const order = (frame: number) => {
      const { container, unmount } = render(<Figure spec={passed} still={frame} />)
      const nodes = [...container.querySelectorAll('svg > *')]
      const bellIndex = nodes.findIndex((n) => n.classList.contains('fm-bell'))
      const bodyIndex = nodes.findIndex((n) => n.querySelector('line, path[stroke-width]'))
      unmount()
      return bellIndex > bodyIndex ? 'front' : 'behind'
    }
    expect(order(0)).toBe('front')
    expect(order(1)).toBe('behind')
  })
})

describe('Figure: yoga blocks (017)', () => {
  const withBlocks = {
    ...spec,
    props: {
      blocks: [
        { x: 60, size: 'tall' },
        { x: 190, size: 'low' },
      ],
    },
  } as typeof spec

  it('draws none unless the figure has blocks', () => {
    const { container } = render(<Figure spec={spec} still={0} />)
    expect(container.querySelector('.fm-block')).toBeNull()
  })

  it('draws one per block in both styles, behind the body', () => {
    for (const style of ['classic', 'doodle'] as const) {
      const { container, unmount } = render(
        <Figure spec={withBlocks} figureStyle={style} still={0} />,
      )
      const blocks = container.querySelectorAll('.fm-block')
      expect(blocks).toHaveLength(2)
      const body = container.querySelector('svg circle')!
      expect(
        blocks[1].compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      unmount()
    }
  })
})

describe('Figure: yoga strap (017)', () => {
  const draw = (strap: object, style: 'classic' | 'doodle' = 'classic') => {
    const figure = { ...spec, props: { strap } } as typeof spec
    return render(<Figure spec={figure} figureStyle={style} still={0} />).container
  }

  it('draws none unless the figure has a strap', () => {
    const { container } = render(<Figure spec={spec} still={0} />)
    expect(container.querySelector('.fm-strap')).toBeNull()
  })

  it('draws two lines from both hands to a foot, over the body', () => {
    for (const style of ['classic', 'doodle'] as const) {
      const container = draw({ hands: 'both', foot: 'N' }, style)
      const lines = container.querySelectorAll('.fm-strap')
      expect(lines).toHaveLength(2)
      const body = container.querySelector('svg circle')!
      expect(lines[0].compareDocumentPosition(body) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
    }
  })

  it('draws one line between the hands', () => {
    expect(draw({ hands: 'both' }).querySelectorAll('.fm-strap')).toHaveLength(1)
  })
})

describe('Figure: fingertips (018)', () => {
  const pointing = (p: Pose): Pose => ({
    ...p,
    N: { ...p.N, fi: [p.N.wr[0], p.N.wr[1] - 10] },
  })
  const withTips = { ...spec, keyframes: spec.keyframes.map(pointing) }

  it('draws none unless a pose has them', () => {
    const { container } = render(<Figure spec={spec} still={0} />)
    expect(container.querySelector('.fm-hand')).toBeNull()
  })

  it('draws one line for each side that has them, in both styles', () => {
    for (const style of ['classic', 'doodle'] as const) {
      const { container, unmount } = render(
        <Figure spec={withTips} figureStyle={style} still={0} />,
      )
      expect(container.querySelectorAll('.fm-hand')).toHaveLength(1)
      unmount()
    }
  })
})

describe('Figure: strap behind the body (018)', () => {
  const at = ['front', 'front', 'back', 'front'] as ('front' | 'back')[]
  const passing = {
    ...spec,
    keyframes: [spec.keyframes[0], spec.keyframes[1], spec.keyframes[0], spec.keyframes[1]],
    props: { strap: { hands: 'both' as const, at } },
  }
  const placed = (still: number) => {
    const { container } = render(<Figure spec={passing} still={still} />)
    const strap = container.querySelector('.fm-strap')!
    const body = container.querySelector('svg circle')!
    return strap.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING
      ? 'behind'
      : 'in front'
  }

  it('is drawn in front or behind with the pose', () => {
    expect(placed(0)).toBe('in front')
    expect(placed(2)).toBe('behind')
  })
})

describe('Figure: staying in a position (021)', () => {
  const two = lowLungeHamstring.standard.figure
  const rows = (c: HTMLElement) => ({
    breath: c.querySelector('.fm-figure__breath')?.textContent,
    caption: c.querySelector('figcaption')?.textContent,
  })
  const headIsAt = (c: HTMLElement, frame: number) => {
    const [x, y] = two.keyframes[frame].head
    return [...c.querySelectorAll('circle')].some(
      (e) => Number(e.getAttribute('cx')) === x && Number(e.getAttribute('cy')) === y,
    )
  }
  const play = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

  it('shows what comes next while in the first pose, in both styles', () => {
    for (const style of ['classic', 'doodle'] as const) {
      const { container } = render(<Figure spec={two} stay={0} figureStyle={style} />)
      expect(rows(container)).toEqual({
        breath: 'Stay here and breathe slowly',
        caption: `Next: ${two.labels[0]}`,
      })
    }
  })

  it('has no caption in the second position, and keeps both rows', () => {
    for (const style of ['classic', 'doodle'] as const) {
      const { container } = render(<Figure spec={two} stay={1} figureStyle={style} />)
      expect(rows(container)).toEqual({ breath: 'Stay here and breathe slowly', caption: '' })
    }
  })

  it('stays in the first pose, then moves once to the second and stays', () => {
    vi.useFakeTimers()
    const { container, rerender } = render(<Figure spec={two} stay={0} pace="slow" />)
    play(10_000)
    expect(headIsAt(container, 0)).toBe(true)
    rerender(<Figure spec={two} stay={1} pace="slow" />)
    play(3000)
    expect(headIsAt(container, 1)).toBe(true)
    play(20_000)
    expect(headIsAt(container, 1)).toBe(true)
    vi.useRealTimers()
  })

  it('doesn’t move while it isn’t playing', () => {
    vi.useFakeTimers()
    const { container, rerender } = render(<Figure spec={two} stay={0} />)
    rerender(<Figure spec={two} stay={1} playing={false} />)
    play(5000)
    expect(headIsAt(container, 0)).toBe(true)
    vi.useRealTimers()
  })

  it('changes pose without the movement when motion is reduced', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    const { container, rerender } = render(<Figure spec={two} stay={0} />)
    rerender(<Figure spec={two} stay={1} />)
    play(50)
    expect(headIsAt(container, 1)).toBe(true)
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })
})
