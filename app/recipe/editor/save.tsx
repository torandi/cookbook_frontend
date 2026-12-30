'use client'

import { useRecipeEditorStore } from './state'
import { showSuccessAlert, showErrorAlert } from '@/app/ui/alert-state'
import { addRecipe, updateRecipe } from '@/app/backend/recipe'
import { formatRecipeValidationError } from '@/app/backend/validation'

import Button from '@mui/material/Button';
import { useRouter } from 'next/navigation'
import { clearRecipeDraft } from './draft';

export const SaveButton = ({ recipeId }: { recipeId?: number }) => {
	const router = useRouter()
	const getData = useRecipeEditorStore( state => state.getForBackend )
	const resetState = useRecipeEditorStore((state) => state.reset)


	const saveRecipe = async () => {
		const data = getData();
		if (!data.cuisine) {
			showErrorAlert('Välj ett kök för receptet', 10000)
			return
		}
		if (data.portionStep === null || !Number.isInteger(data.portionStep) || data.portionStep < 1) {
			showErrorAlert('Portionssteg måste vara ett heltal på minst 1', 10000)
			return
		}
		const recipe = { ...data, cuisine: data.cuisine, portionStep: data.portionStep }
		const { data: recipeData, error, errorDetail } = recipeId != undefined
			? await updateRecipe(recipeId, recipe)
			: await addRecipe(recipe);

		if (recipeData) {
			clearRecipeDraft(recipeId)
			resetState()
			showSuccessAlert(recipeId != undefined ? 'Recept uppdaterat' : 'Recept sparat')

			router.push(`/recipe/${recipeData.id}`)
		} else {
			const validationError = formatRecipeValidationError(errorDetail ?? error)
			showErrorAlert(validationError ?? error ?? 'Misslyckades att spara recept', 10000)
		}
	}

	return (
			<Button
				className="float-right"
				variant="contained"
				onClick={saveRecipe}
			>
				Spara
			</Button>
	)
}

