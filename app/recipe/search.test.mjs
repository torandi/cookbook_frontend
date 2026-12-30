import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fromSavedFilters, parseRange, refineRecipeSearch, shuffleRecipes, toSavedFilters } from './search.ts'

const tag = { id: 1, name: 'Tag', color: '#000000' }
const recipes = [
	{ id: 1, name: 'Zebra', cuisine: { id: 1, name: 'Svenskt' }, totalTime: 30, activeTime: 10, spicy: 0, tags: [tag] },
	{ id: 2, name: 'Äpple', cuisine: { id: 2, name: 'Asiatiskt' }, totalTime: 20, activeTime: 30, spicy: 2, tags: [] },
	{ id: 3, name: 'Banan', cuisine: { id: 1, name: 'Svenskt' }, totalTime: null, activeTime: null, spicy: null, tags: [] },
	{ id: 4, name: 'Alfa', cuisine: { id: 2, name: 'Asiatiskt' }, totalTime: 30, activeTime: 5, spicy: 3, tags: [tag] },
]
const randomOrder = [recipes[2], recipes[0], recipes[3], recipes[1]]
const defaults = {
	excludedTags: [], cuisineId: null, minTime: null, maxTime: null, activeTime: false,
	minSpicy: null, maxSpicy: null, minimumScores: {}, sort: 'random', groupByCuisine: false,
}
const search = (options = {}) => refineRecipeSearch(recipes, randomOrder, { ...defaults, ...options }).map(recipe => recipe.id)

test('filters cuisine, excluded tags, and inclusive open-ended ranges', () => {
	assert.deepEqual(search({ cuisineId: 2, excludedTags: [tag] }), [2])
	assert.deepEqual(search({ minTime: 30 }), [1, 4])
	assert.deepEqual(search({ maxTime: 20 }), [2])
	assert.deepEqual(search({ minTime: 5, maxTime: 10, activeTime: true }), [1, 4])
	assert.deepEqual(search({ minSpicy: 0, maxSpicy: 2 }), [3, 1, 2])
	assert.deepEqual(search({ minSpicy: 0, maxSpicy: 3 }), [3, 1, 4, 2])
	assert.deepEqual(search({ minSpicy: 3 }), [4])
	assert.deepEqual(search({ maxSpicy: 0 }), [3, 1])
	assert.deepEqual(search({ minSpicy: 1, maxSpicy: 2 }), [2])
	assert.deepEqual(search({ excludedTags: [tag] }), [3, 2])
	assert.deepEqual(search({ excludedTags: [{ id: 2, name: 'Other', color: '#000000' }, tag] }), [3, 2])
	assert.deepEqual(search(), [3, 1, 4, 2])
})

test('filters recipes by each selected person minimum score', () => {
	const scoredRecipes = [
		{ ...recipes[0], scores: [{ id: 'alice', name: 'Alice', score: 4 }, { id: 'bob', name: 'Bob', score: 2 }] },
		{ ...recipes[1], scores: [{ id: 'alice', name: 'Alice', score: 3 }] },
		{ ...recipes[2], scores: [{ id: 'bob', name: 'Bob', score: 5 }] },
		{ ...recipes[3], scores: [] },
	]
	const filterScores = minimumScores => refineRecipeSearch(
		scoredRecipes,
		scoredRecipes,
		{ ...defaults, minimumScores },
	).map(recipe => recipe.id)

	assert.deepEqual(filterScores({ alice: 4 }), [1])
	assert.deepEqual(filterScores({ bob: 4 }), [3])
	assert.deepEqual(filterScores({ alice: 3, bob: 2 }), [1])
	assert.deepEqual(filterScores({ alice: null }), [1, 2, 3, 4])
})

test('validates open ranges, zero, bounds and invalid values', () => {
	assert.deepEqual(parseRange('', ''), { min: null, max: null, valid: true })
	assert.deepEqual(parseRange('0', '3', 3), { min: 0, max: 3, valid: true })
	assert.equal(parseRange('2', '', 3).valid, true)
	assert.equal(parseRange('', '2', 3).valid, true)
	assert.equal(parseRange('3', '2', 3).valid, false)
	assert.equal(parseRange('-1', '').valid, false)
	assert.equal(parseRange('', '4', 3).valid, false)
	assert.equal(parseRange('1.5', '').valid, false)
	assert.equal(parseRange('abc', '').valid, false)
})

test('sorts by random order, Swedish name, or total time with unknown times last', () => {
	assert.deepEqual(search({ sort: 'name' }), [4, 3, 1, 2])
	assert.deepEqual(search({ sort: 'time' }), [2, 1, 4, 3])
	assert.deepEqual(search({ sort: 'time', activeTime: true }), [2, 1, 4, 3])
})

test('groups by cuisine name for name sort and random order for time or random sort', () => {
	assert.deepEqual(search({ groupByCuisine: true, sort: 'name' }), [4, 2, 3, 1])
	assert.deepEqual(search({ groupByCuisine: true, sort: 'time' }), [1, 3, 2, 4])
	assert.deepEqual(search({ groupByCuisine: true }), [3, 1, 4, 2])
})

test('saved view filters survive a round trip through the form', () => {
	const saved = {
		search: 'soppa', tagIds: [1], excludedTagIds: [2], cuisineId: 3, minTime: 0, maxTime: null, activeTime: true,
		minSpicy: 0, maxSpicy: 2, minimumScores: { alice: 4 }, sort: 'time', groupByCuisine: true,
	}
	const form = fromSavedFilters(saved)
	assert.deepEqual([form.minTime, form.maxTime], ['0', ''])
	assert.deepEqual(toSavedFilters(form), saved)
	// Cleared ratings are not a change
	assert.deepEqual(toSavedFilters({ ...form, minimumScores: { bob: null, alice: 4 } }), saved)
})

test('shuffle preserves every recipe without modifying the input', () => {
	const result = shuffleRecipes(recipes)
	assert.notEqual(result, recipes)
	assert.deepEqual(result.map(recipe => recipe.id).sort(), [1, 2, 3, 4])
	assert.deepEqual(recipes.map(recipe => recipe.id), [1, 2, 3, 4])
})
