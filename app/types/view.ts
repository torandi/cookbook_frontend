import type { RecipeSort } from '@/app/recipe/search'

export type SavedSearchFilters = {
	search: string
	tagIds: number[]
	excludedTagIds: number[]
	cuisineId: number | null
	minTime: number | null
	maxTime: number | null
	activeTime: boolean
	minSpicy: number | null
	maxSpicy: number | null
	minimumScores: Record<string, number>
	sort: RecipeSort
	groupByCuisine: boolean
}

export type SearchViewData = {
	name: string
	showInTopMenu: boolean
	filters: SavedSearchFilters
}

export type SearchViewType = SearchViewData & { id: number }
