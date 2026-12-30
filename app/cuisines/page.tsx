'use client'

import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import { addCuisine, deleteCuisine, updateCuisine, useCuisines, type Cuisine } from '@/app/backend/cuisine'
import CuisineChip from '@/app/components/cuisineChip'
import FullCard from '@/app/components/fullcard'
import Spinner from '@/app/components/spinner'
import { showErrorAlert, showSuccessAlert } from '@/app/ui/alert-state'

export default function CuisinesPage() {
	const { cuisines, isLoading, error } = useCuisines()
	const [search, setSearch] = useState('')
	const [dialogOpen, setDialogOpen] = useState(false)
	const [editing, setEditing] = useState<Cuisine | null>(null)
	const [name, setName] = useState('')
	const [saving, setSaving] = useState(false)
	const [deletingId, setDeletingId] = useState<number | null>(null)
	const filtered = cuisines
		.filter((cuisine) => cuisine.name.toLowerCase().includes(search.trim().toLowerCase()))
		.sort((a, b) => a.name.localeCompare(b.name, 'sv'))

	const openDialog = (cuisine: Cuisine | null) => {
		setEditing(cuisine)
		setName(cuisine?.name ?? '')
		setDialogOpen(true)
	}

	const closeDialog = () => {
		if (!saving) setDialogOpen(false)
	}

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const trimmedName = name.trim()
		if (!trimmedName || saving) return
		if (editing && trimmedName === editing.name) {
			setDialogOpen(false)
			return
		}

		setSaving(true)
		const result = editing
			? await updateCuisine(editing.id, trimmedName)
			: await addCuisine(trimmedName)
		setSaving(false)
		if (!result.data) {
			showErrorAlert(result.error ?? 'Kunde inte spara köket')
			return
		}
		setDialogOpen(false)
		showSuccessAlert(editing ? 'Kök uppdaterat' : 'Kök skapat')
	}

	const handleDelete = async (cuisine: Cuisine) => {
		if (deletingId !== null || !window.confirm(`Ta bort köket "${cuisine.name}"?`)) return
		setDeletingId(cuisine.id)
		const result = await deleteCuisine(cuisine.id)
		setDeletingId(null)
		if (result.error) {
			showErrorAlert(result.error)
			return
		}
		showSuccessAlert('Kök borttaget')
	}

	return (
		<Box sx={{ p: 2, maxWidth: 900, mx: 'auto' }}>
			<Stack spacing={2}>
				<FullCard>
					<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
						<TextField label="Sök kök" value={search} onChange={(event) => setSearch(event.target.value)} />
						<Tooltip title="Skapa kök">
							<IconButton aria-label="Skapa kök" onClick={() => openDialog(null)}>
								<AddIcon />
							</IconButton>
						</Tooltip>
					</Box>
				</FullCard>
				<FullCard>
					{isLoading ? (
						<Spinner sx={{ justifyContent: 'center', py: 2 }} />
					) : error ? (
						<Typography color="error">Kunde inte hämta kök</Typography>
					) : (
						<TableContainer>
							<Table size="small">
								<TableHead>
									<TableRow><TableCell>Namn</TableCell><TableCell align="right" /></TableRow>
								</TableHead>
								<TableBody>
									{filtered.map((cuisine) => (
										<TableRow key={cuisine.id} hover>
											<TableCell><CuisineChip cuisine={cuisine} /></TableCell>
											<TableCell align="right">
												<Tooltip title="Redigera kök">
													<IconButton aria-label={`Redigera ${cuisine.name}`} onClick={() => openDialog(cuisine)}>
														<EditIcon fontSize="small" />
													</IconButton>
												</Tooltip>
												<Tooltip title="Ta bort kök">
													<span>
														<IconButton
															aria-label={`Ta bort ${cuisine.name}`}
															color="error"
															disabled={deletingId !== null}
															onClick={() => handleDelete(cuisine)}
														>
															<DeleteIcon fontSize="small" />
														</IconButton>
													</span>
												</Tooltip>
											</TableCell>
										</TableRow>
									))}
									{filtered.length === 0 && (
										<TableRow><TableCell colSpan={2} align="center">
											<Typography color="text.secondary">Inga kök hittades</Typography>
										</TableCell></TableRow>
									)}
								</TableBody>
							</Table>
						</TableContainer>
					)}
				</FullCard>
			</Stack>
			<Dialog open={dialogOpen} onClose={closeDialog} fullWidth>
				<form onSubmit={handleSubmit}>
					<DialogTitle>{editing ? 'Redigera kök' : 'Skapa kök'}</DialogTitle>
					<DialogContent>
						<TextField
							autoFocus
							fullWidth
							required
							label="Namn"
							value={name}
							onChange={(event) => setName(event.target.value)}
							disabled={saving}
							slotProps={{ htmlInput: { maxLength: 64 } }}
							sx={{ mt: 1 }}
						/>
					</DialogContent>
					<DialogActions>
						<Button onClick={closeDialog} disabled={saving} color="inherit">Avbryt</Button>
						<Button type="submit" variant="contained" disabled={saving || !name.trim()}>
							{editing ? 'Spara' : 'Skapa'}
						</Button>
					</DialogActions>
				</form>
			</Dialog>
		</Box>
	)
}
