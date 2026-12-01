import { expect, test } from 'vitest'
import { buildScenes, countUp, sceneAt, totalDuration } from './scenes'

test('scenes are laid end to end with intro and outro', () => {
  const scenes = buildScenes('Uber', 2026, [{ title: 'Rides', value: '110' }])
  expect(scenes.map((s) => [s.value, s.start, s.duration])).toEqual([
    ['Uber', 0, 2.5],
    ['110', 2.5, 3.5],
    ['OpenWrapped', 6, 2.5],
  ])
  expect(totalDuration(scenes)).toBe(8.5)
  expect(sceneAt(scenes, 0).value).toBe('Uber')
  expect(sceneAt(scenes, 2.5).value).toBe('110')
  expect(sceneAt(scenes, 99).value).toBe('OpenWrapped')
})

test('countUp', () => {
  expect(countUp('$2,916.87', 0.5)).toBe('$1,458.44')
  expect(countUp('110', 0)).toBe('0')
  expect(countUp('1,000 items', 0.5)).toBe('500 items')
  expect(countUp('110', 1)).toBe('110')
  expect(countUp('San Francisco', 0.5)).toBe('San Francisco')
})
