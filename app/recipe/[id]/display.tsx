'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { useRecipe, useRecipeScores, updateRecipeScore, generateShareKey, deleteShareKey } from '@/app/backend/recipe'
import { postBackend } from '@/app/backend/backend'
import { showErrorAlert, showSuccessAlert } from '@/app/ui/alert-state'

import FullCard from '@/app/components/fullcard'
import ShareDialog from '@/app/components/shareDialog'
import RecipeDisplayContent from '@/app/components/recipeDisplayContent'

import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import ShareIcon from '@mui/icons-material/Share'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Rating from '@mui/material/Rating'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'


type RecipeDisplayProps = {
	recipeId: number
}

function RecipeScores({ recipeId }: RecipeDisplayProps) {
	const { scores, error, isLoading } = useRecipeScores(recipeId)
	const [saving, setSaving] = useState(false)

	const saveScore = async (personId: string, score: number | null) => {
		setSaving(true)
		try {
			const result = await updateRecipeScore(recipeId, personId, score)
			if (result.error) {
				showErrorAlert(`Kunde inte spara betyget: ${result.error}`, 10000)
			}
		} catch (error) {
			showErrorAlert(`Kunde inte uppdatera betyget: ${error instanceof Error ? error.message : String(error)}`, 10000)
		} finally {
			setSaving(false)
		}
	}

	if (error) {
		return <FullCard className="w-full"><Alert severity="error">Kunde inte ladda betyg: {error.message}</Alert></FullCard>
	}
	if (isLoading || !scores?.length) {
		return null
	}

	return (
		<FullCard className="w-full">
			<Typography variant="h5" component="h2" sx={{ mb: 2 }}>Betyg</Typography>
			<Stack spacing={1}>
				{scores.map((person) => (
					<Box key={person.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
						<Typography sx={{ minWidth: 100 }}>{person.name}</Typography>
						<Rating
							name={`score-${person.id}`}
							value={person.score}
							disabled={saving}
							getLabelText={(value) => `${person.name}: ${value} av 5`}
							onChange={(_, value) => void saveScore(person.id, value)}
						/>
						<Button disabled={saving || person.score === null} onClick={() => void saveScore(person.id, null)}>
							Rensa
						</Button>
					</Box>
				))}
			</Stack>
		</FullCard>
	)
}

export default function RecipeDisplay({ recipeId }: RecipeDisplayProps) {
	const router = useRouter()
	const [isDeleting, setIsDeleting] = useState(false)
	const [shareDialogOpen, setShareDialogOpen] = useState(false)
	const [localShareKey, setLocalShareKey] = useState<string | undefined>(undefined)
	const [portions, setPortions] = useState<number | null>(null)
	const [allowCups, setAllowCups] = useState(true)

	const { recipe, error, isLoading } = useRecipe(recipeId, {
		portions: portions ?? undefined,
		allowCups,
	})

	useEffect(() => {
		if (recipe && localShareKey === undefined) {
			setLocalShareKey(recipe.shareKey)
		}
	}, [recipe, localShareKey])

	const goToEdit = () => {
		router.push(`/recipe/edit/${recipeId}`)
	}

	const deleteRecipe = async () => {
		if (isDeleting) {
			return
		}

		const accepted = window.confirm('Är du säker på att du vill ta bort receptet?')
		if (!accepted) {
			return
		}

		setIsDeleting(true)
		const { error: deleteError } = await postBackend<null>(
			`recipes/${recipeId}`,
			null,
			{ method: 'DELETE' },
		)

		if (deleteError) {
			showErrorAlert(deleteError ?? 'Misslyckades att ta bort receptet', 10000)
			setIsDeleting(false)
			return
		}

		showSuccessAlert('Recept borttaget')
		router.replace('/recipe')
	}

	const handleGenerateShareKey = async () => {
		const result = await generateShareKey(recipeId)
		if (result.error) {
			return { error: result.error }
		}
		setLocalShareKey(result.data?.key)
		return {}
	}

	const handleDeleteShareKey = async () => {
		const result = await deleteShareKey(recipeId)
		if (result.error) {
			return { error: result.error }
		}
		setLocalShareKey(undefined)
		return {}
	}

	const footer = (
		<>
			{recipe && <RecipeScores recipeId={recipeId} />}
			<FullCard className="w-full">
				<Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
					<Button
						variant="outlined"
						startIcon={<ShareIcon />}
						onClick={() => setShareDialogOpen(true)}
					>
						Dela
					</Button>
					<Button
						variant="outlined"
						startIcon={<EditIcon />}
						onClick={goToEdit}
					>
						Redigera
					</Button>
					<Button
						variant="outlined"
						color="error"
						startIcon={<DeleteIcon />}
						onClick={deleteRecipe}
						disabled={isDeleting}
					>
						Ta bort
					</Button>
				</Box>
			</FullCard>
		</>
	)

	return (
		<>
			<RecipeDisplayContent
				recipe={recipe}
				portions={portions}
				setPortions={setPortions}
				allowCups={allowCups}
				setAllowCups={setAllowCups}
				error={error}
				isLoading={isLoading}
				footer={footer}
			/>

			{ recipe && (
				<ShareDialog
					open={shareDialogOpen}
					recipeId={recipeId}
					recipeName={recipe.name}
					shareKey={localShareKey}
					onClose={() => setShareDialogOpen(false)}
					onGenerateKey={handleGenerateShareKey}
					onDeleteKey={handleDeleteShareKey}
				/>
			)}
		</>
	)
}