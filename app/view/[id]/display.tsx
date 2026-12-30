'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { mutate } from 'swr'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import SaveIcon from '@mui/icons-material/Save'

import { deleteView, updateView, useViews } from '@/app/backend/view'
import Spinner from '@/app/components/spinner'
import ViewDialog from '@/app/components/viewDialog'
import RecipeSearch from '@/app/recipe/recipeSearch'
import { fromSavedFilters, parseRange, toSavedFilters } from '@/app/recipe/search'
import { showErrorAlert, showSuccessAlert } from '@/app/ui/alert-state'
import type { SearchViewType } from '@/app/types/view'

function View({ view }: { view: SearchViewType }) {
	const router = useRouter()
	const [filters, setFilters] = useState(() => fromSavedFilters(view.filters))
	const [dialogOpen, setDialogOpen] = useState(false)
	const [busy, setBusy] = useState(false)

	const current = toSavedFilters(filters)
	const changed = JSON.stringify(current) !== JSON.stringify(toSavedFilters(fromSavedFilters(view.filters)))
	const valid = parseRange(filters.minTime, filters.maxTime).valid &&
		(filters.minSpicy === null || filters.maxSpicy === null || filters.minSpicy <= filters.maxSpicy)

	const save = async () => {
		setBusy(true)
		const { error } = await updateView(view.id, { filters: current })
		setBusy(false)
		if (error) {
			showErrorAlert(error)
			return
		}
		showSuccessAlert('Vyn sparad')
	}

	const rename = async (name: string, showInTopMenu: boolean) => {
		const { error } = await updateView(view.id, { name, showInTopMenu })
		if (error) {
			showErrorAlert(error)
			return false
		}
		return true
	}

	const remove = async () => {
		if (!window.confirm(`Ta bort vyn "${view.name}"?`)) return
		setBusy(true)
		const { error } = await deleteView(view.id)
		if (error) {
			setBusy(false)
			showErrorAlert(error)
			return
		}
		showSuccessAlert('Vyn borttagen')
		router.replace('/recipe')
		await mutate('views')
	}

	return (
		<>
			<RecipeSearch
				title={view.name}
				filters={filters}
				onChange={setFilters}
				defaultExpanded={false}
				actions={
					<>
						<Button size="small" variant="contained" startIcon={<SaveIcon />}
							disabled={busy || !changed || !valid} onClick={save}>
							Spara
						</Button>
						<Button size="small" startIcon={<EditIcon />} disabled={busy} onClick={() => setDialogOpen(true)}>
							Byt namn
						</Button>
						<Button size="small" color="error" startIcon={<DeleteIcon />} disabled={busy} onClick={remove}>
							Ta bort
						</Button>
					</>
				}
			/>
			{dialogOpen && (
				<ViewDialog title="Byt namn" initialName={view.name} initialShowInTopMenu={view.showInTopMenu}
					onClose={() => setDialogOpen(false)} onSubmit={rename} />
			)}
		</>
	)
}

export default function ViewDisplay({ viewId }: { viewId: number }) {
	const { views, error } = useViews()

	if (error) return <Alert severity="error">Kunde inte hämta vyn</Alert>
	if (!views) return <Spinner />

	const view = views.find(candidate => candidate.id === viewId)
	if (!view) return <Alert severity="warning">Vyn finns inte</Alert>

	return <View key={view.id} view={view} />
}
