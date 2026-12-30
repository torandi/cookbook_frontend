'use client'

import { postBackend, useBackend } from './backend'

export type Cuisine = { id: number, name: string }

export function useCuisines() {
	const { data, error, isLoading } = useBackend<Cuisine[]>('cuisines')
	return { cuisines: data ?? [], error, isLoading }
}

export function addCuisine(name: string) {
	return postBackend<Cuisine>('cuisines', { name }, { includeAuth: true })
}
