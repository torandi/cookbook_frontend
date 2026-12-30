'use client'

import { useState } from 'react'

import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import TextField from '@mui/material/TextField'

type ViewDialogProps = {
	title: string
	initialName?: string
	initialShowInTopMenu?: boolean
	onClose: () => void
	// Resolves to true when saved, which closes the dialog
	onSubmit: (name: string, showInTopMenu: boolean) => Promise<boolean>
}

// Mount only while open, so that the fields start from the initial values
export default function ViewDialog({
	title, initialName = '', initialShowInTopMenu = false, onClose, onSubmit,
}: ViewDialogProps) {
	const [name, setName] = useState(initialName)
	const [showInTopMenu, setShowInTopMenu] = useState(initialShowInTopMenu)
	const [isSubmitting, setIsSubmitting] = useState(false)

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		setIsSubmitting(true)
		const saved = await onSubmit(name.trim(), showInTopMenu)
		setIsSubmitting(false)
		if (saved) onClose()
	}

	return (
		<Dialog open onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="xs">
			<form onSubmit={handleSubmit}>
				<DialogTitle>{title}</DialogTitle>
				<DialogContent>
					<TextField
						autoFocus
						fullWidth
						label="Namn"
						value={name}
						onChange={event => setName(event.target.value)}
						slotProps={{ htmlInput: { maxLength: 64 } }}
						sx={{ mt: 1 }}
					/>
					<FormControlLabel
						control={<Checkbox checked={showInTopMenu}
							onChange={event => setShowInTopMenu(event.target.checked)} />}
						label="Visa i toppmenyn"
					/>
				</DialogContent>
				<DialogActions>
					<Button onClick={onClose} color="inherit" disabled={isSubmitting}>
						Avbryt
					</Button>
					<Button type="submit" variant="contained" disabled={isSubmitting || !name.trim()}>
						Spara
					</Button>
				</DialogActions>
			</form>
		</Dialog>
	)
}
