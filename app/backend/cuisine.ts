'use client'

import { postBackend, useBackend } from './backend'
import { mutate } from 'swr'

export type Cuisine = { id: number, name: string }

export function useCuisines() {
	const { data, error, isLoading } = useBackend<Cuisine[]>('cuisines')
	return { cuisines: data ?? [], error, isLoading }
}

export function addCuisine(name: string) {
	return postBackend<Cuisine>('cuisines', { name }, { includeAuth: true })
}

export async function updateCuisine(id: number, name: string) {
	const result = await postBackend<Cuisine>(`cuisines/${id}`, { name }, { includeAuth: true, method: 'PUT' })
	if (result.data) {
		await mutate((key) => typeof key === 'string' &&
			(key === 'cuisines' || key.startsWith('recipes/') || key.startsWith('plans/')))
	}
	return result
}

export async function deleteCuisine(id: number) {
	const result = await postBackend<null>(`cuisines/${id}`, null, { includeAuth: true, method: 'DELETE' })
	if (!result.error) {
		await mutate('cuisines')
	}
	return result
}
