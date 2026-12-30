'use client'

import { mutate } from 'swr'

import type { SearchViewData, SearchViewType } from '@/app/types/view'
import { postBackend, useBackend } from './backend'

export function useViews(enabled = true) {
	const { data, error, isLoading } = useBackend<SearchViewType[]>(enabled ? 'views' : null)
	return { views: data, error, isLoading }
}

export function addView(view: SearchViewData) {
	return postBackend<SearchViewType>('views', view)
}

export async function updateView(id: number, changes: Partial<SearchViewData>) {
	const result = await postBackend<SearchViewType>(`views/${id}`, changes, { method: 'PUT' })
	if (!result.error) {
		await mutate('views')
	}
	return result
}

// The caller refreshes 'views' after leaving the deleted view
export function deleteView(id: number) {
	return postBackend<null>(`views/${id}`, null, { method: 'DELETE' })
}
