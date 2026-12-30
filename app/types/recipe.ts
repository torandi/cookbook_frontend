import { DbObject } from '@/app/types/dbobject';
import { RecipeIngredientType } from '@/app/types/ingredient';
import { TagType } from '@/app/types/tag';
import type { Cuisine } from '@/app/backend/cuisine';

import { matchSorter } from 'match-sorter';

export interface InstructionGroupType {
	name: string | null;
	instructions: string[];
}

export interface IngredientGroupType {
	name: string | null;
	ingredients: RecipeIngredientType[];
}

export interface RecipeType extends DbObject {
	name : string;
	description: string;
	defaultWeight: boolean;
	portions: number | null;
	portionStep: number;
	portionName: string;
	cuisine: Cuisine;
	activeTime: number | null;
	totalTime: number | null;
	spicy: number | null;
	ingredients : IngredientGroupType[];
	instructions : InstructionGroupType[];
	subRecipes: RecipeType[];
	tags: TagType[];
	shareKey?: string;
}

export interface RecipeReferenceType {
	id: number;
	proportions: number;
}

export type RecipeBackendType = Omit<RecipeType, 'subRecipes'> & {
	subRecipes: RecipeReferenceType[]; 
};

export interface RecipeSummaryType extends DbObject {
	name : string;
	description: string;
	cuisine: Cuisine;
	activeTime: number | null;
	totalTime: number | null;
	spicy?: number | null;
	tags?: TagType[];
	scores?: { id: string; name: string; score: number }[];
}

export const filterRecipes = (recipes: RecipeSummaryType[], search: string, selectedTags: Pick<TagType, 'id'>[]) => {
	return matchSorter(
		recipes,
		search,
		{
			keys: ['name', 'description', 'cuisine.name'],
			threshold: matchSorter.rankings.CONTAINS,
			baseSort: (a, b) => String(a.rankedValue).localeCompare(String(b.rankedValue), "sv"),
		}
	).filter(
		(r) => selectedTags.every((tag) => r.tags?.some((recipeTag) => recipeTag.id === tag.id))
	)
}