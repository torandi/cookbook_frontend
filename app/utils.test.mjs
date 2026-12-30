import { test } from 'node:test'
import assert from 'node:assert/strict'
import { firstLine, formatQuantity } from './utils.ts'

test('returns only the first trimmed line of a description', () => {
	assert.equal(firstLine('First line\nSecond line'), 'First line')
	assert.equal(firstLine('  First line\r\nSecond line'), 'First line')
	assert.equal(firstLine('Only line'), 'Only line')
	assert.equal(firstLine(null), '')
	assert.equal(firstLine(undefined), '')
})

test('uses decimals when a quantity has no close simple fraction', () => {
	assert.equal(formatQuantity(0.4, 'st'), '0,4 st')
	assert.equal(formatQuantity(1.4, 'st'), '1,4 st')
	assert.equal(formatQuantity(0.1, 'st'), '0,1 st')
	assert.equal(formatQuantity(0.01, 'st'), '0,01 st')
	assert.equal(formatQuantity(0.001, 'st'), '0,001 st')
})

test('keeps convenient fractions and ordinary quantities', () => {
	assert.equal(formatQuantity(0.5, 'dl'), '1/2 dl')
	assert.equal(formatQuantity(3.33, 'msk'), '3 1/3 msk')
	assert.equal(formatQuantity(2, 'st'), '2 st')
	assert.equal(formatQuantity(12.34, 'g'), '12 g')
	assert.equal(formatQuantity(null, 'st'), '-')
})
