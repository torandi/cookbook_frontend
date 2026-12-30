import { test } from 'node:test'
import assert from 'node:assert/strict'
import { adjustPortions } from './portions.ts'

test('adjusts portions by the recipe step without going below one', () => {
	assert.equal(adjustPortions(40, 10, 1), 50)
	assert.equal(adjustPortions(40, 10, -1), 30)
	assert.equal(adjustPortions(7, 10, -1), 1)
	assert.equal(adjustPortions(4, 1, 1), 5)
	assert.equal(adjustPortions(4, 1, -1), 3)
})
