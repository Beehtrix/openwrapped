import { expect, test } from 'vitest'
import { buildScenes, sceneAt, totalDuration } from './timeline'

test('scenes are laid end to end with intro and outro', () => {
  const scenes = buildScenes('Uber', 2026, [{ kind: 'stat', title: 'Rides', value: 110 }])
  expect(scenes.map((s) => [s.title, s.start, s.duration])).toEqual([
    ['Your 2026 on', 0, 2.5],
    ['Rides', 2.5, 3.5],
    ['Get yours at', 6, 2.5],
  ])
  expect(totalDuration(scenes)).toBe(8.5)
  expect(sceneAt(scenes, 0).title).toBe('Your 2026 on')
  expect(sceneAt(scenes, 2.5).title).toBe('Rides')
  expect(sceneAt(scenes, 99).title).toBe('Get yours at')
})
