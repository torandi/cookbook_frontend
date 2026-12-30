import type { RecipeSummaryType } from '@/app/types/recipe'
import type { TagType } from '@/app/types/tag'

export type RecipeSort = 'random' | 'name' | 'time'

export type RecipeSearchOptions = {
	excludedTags: TagType[]
	cuisineId: number | null
	minTime: number | null
	maxTime: number | null
	activeTime: boolean
	minSpicy: number | null
	maxSpicy: number | null
	minimumScores: Record<string, number | null>
	sort: RecipeSort
	groupByCuisine: boolean
}

export function parseRange(min: string, max: string, limit?: number) {
	const parse = (value: string) => value === '' ? null : Number(value)
	const minValue = parse(min)
	const maxValue = parse(max)
	const valid = [minValue, maxValue].every(value =>
		value === null || (Number.isInteger(value) && value >= 0 && (limit === undefined || value <= limit))
	) && (minValue === null || maxValue === null || minValue <= maxValue)
	return { min: minValue, max: maxValue, valid }
}

export function shuffleRecipes(recipes: RecipeSummaryType[]): RecipeSummaryType[] {
	const shuffled = [...recipes]
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
		;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
	}
	return shuffled
}

function inRange(value: number | null | undefined, min: number | null, max: number | null) {
	if (min === null && max === null) return true
	return value != null && (min === null || value >= min) && (max === null || value <= max)
}

export function refineRecipeSearch(
	recipes: RecipeSummaryType[],
	randomOrder: RecipeSummaryType[],
	options: RecipeSearchOptions,
): RecipeSummaryType[] {
	const order = new Map(randomOrder.map((recipe, index) => [recipe.id, index]))
	const compareRandom = (a: RecipeSummaryType, b: RecipeSummaryType) =>
		(order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity)
	const compareRecipes = (a: RecipeSummaryType, b: RecipeSummaryType) => {
		if (options.sort === 'name') return a.name.localeCompare(b.name, 'sv') || compareRandom(a, b)
		if (options.sort === 'time') {
			if (a.totalTime == null && b.totalTime != null) return 1
			if (a.totalTime != null && b.totalTime == null) return -1
			return (a.totalTime ?? 0) - (b.totalTime ?? 0) || compareRandom(a, b)
		}
		return compareRandom(a, b)
	}
	const filtered = recipes.filter(recipe =>
		(options.cuisineId === null || recipe.cuisine.id === options.cuisineId) &&
		inRange(options.activeTime ? recipe.activeTime : recipe.totalTime, options.minTime, options.maxTime) &&
		inRange(recipe.spicy ?? 0, options.minSpicy, options.maxSpicy) &&
		Object.entries(options.minimumScores).every(([personId, minimum]) =>
			minimum === null || recipe.scores?.some(score => score.id === personId && score.score >= minimum)
		) &&
		!options.excludedTags.some(tag => recipe.tags?.some(recipeTag => recipeTag.id === tag.id))
	)

	if (!options.groupByCuisine) return filtered.sort(compareRecipes)

	const groups = new Map<number, RecipeSummaryType[]>()
	for (const recipe of filtered.sort(compareRandom)) {
		const group = groups.get(recipe.cuisine.id) ?? []
		group.push(recipe)
		groups.set(recipe.cuisine.id, group)
	}
	const grouped = [...groups.values()]
	if (options.sort === 'name') {
		grouped.sort((a, b) => a[0].cuisine.name.localeCompare(b[0].cuisine.name, 'sv'))
	}
	return grouped.flatMap(group => group.sort(compareRecipes))
}
