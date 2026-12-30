'use client'

import { useRecipeEditorStore } from './state'

import { useShallow } from 'zustand/react/shallow'

import { capitalize, intOrDefault, parseTime } from '@/app/utils'

import TagAutocomplete from '@/app/components/tagAutocomplete'
import { addCuisine, useCuisines, type Cuisine } from '@/app/backend/cuisine'
import { showErrorAlert } from '@/app/ui/alert-state'

import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';
import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';

export const RecipeInfoInput = () => {
	const recipeInfo = useRecipeEditorStore(
	 useShallow( state =>
		({
		 name: state.recipe.name,
		 description: state.recipe.description,
		 portions: state.recipe.portions,
		 portionStep: state.recipe.portionStep,
		 defaultWeight: state.recipe.defaultWeight,
		 activeTime: state.recipe.activeTime,
		 totalTime: state.recipe.totalTime,
		 spicy: state.recipe.spicy,
		 portionName: state.recipe.portionName,
		 tags: state.recipe.tags,
		 cuisine: state.recipe.cuisine,
		}))
	)
	const setName = useRecipeEditorStore( state => state.setName )
	const setDescription = useRecipeEditorStore( state => state.setDescription )
	const setPortions = useRecipeEditorStore( state => state.setPortions )
	const setPortionStep = useRecipeEditorStore( state => state.setPortionStep )
	const setPortionName = useRecipeEditorStore( state => state.setPortionName )
	const setActiveTime = useRecipeEditorStore( state => state.setActiveTime );
	const setTotalTime = useRecipeEditorStore( state => state.setTotalTime );
	const setDefaultWeight = useRecipeEditorStore( state => state.setDefaultWeight )
	const setSpicy = useRecipeEditorStore( state => state.setSpicy )
	const setTags = useRecipeEditorStore( state => state.setTags )
	const setCuisine = useRecipeEditorStore( state => state.setCuisine )
	const { cuisines, isLoading, error } = useCuisines()
	const filter = createFilterOptions<Cuisine & { inputValue?: string }>()

	// todo: category etc, probably in a different component
	return (
		<>
			<Box className="flex flex-row flex-wrap gap-2">
				<TextField
					label="Namn"
					sx={{ flex: '1 1 220px', minWidth: 0 }}
					value={ recipeInfo.name ?? "" }
					onChange={ (event) => setName(event.target.value) }
				/>
				<TextField
					label={ capitalize(recipeInfo.portionName) }
					value={ recipeInfo.portions ?? "" }
					onChange={ (event) => {
						setPortions(intOrDefault(event.target.value, null))
					}}
					sx={{ flex: '0 1 100px', minWidth: 80 }}
					slotProps={{
						htmlInput: {
							className: 'text-right'
						}
					}}
				/>
				<TextField
					label="Portions-enhet"
					value={ recipeInfo.portionName }
					sx={{ flex: '0 1 130px', minWidth: 100 }}
					onChange={ (event) => setPortionName(event.target.value) }
				/>
				<TextField
					label="Portionssteg"
					type="number"
					value={recipeInfo.portionStep ?? ''}
					onChange={(event) => setPortionStep(event.target.value === '' ? null : Number(event.target.value))}
					error={recipeInfo.portionStep === null || !Number.isInteger(recipeInfo.portionStep) || recipeInfo.portionStep < 1}
					sx={{ flex: '0 1 130px', minWidth: 100 }}
					slotProps={{ htmlInput: { min: 1, step: 1 } }}
				/>
				<Box
					component="fieldset"
					sx={{
						m: 0,
						px: 1.5,
						pb: 0,
						pt: 0,
						height: 56,
						border: 1,
						borderColor: 'action.disabled',
						borderRadius: 1,
						minWidth: 'max-content',
					}}
				>
					<Box component="legend" sx={{ px: 0.5, typography: 'caption', color: 'text.secondary' }}>
						Hetta
					</Box>
					<Box sx={{ display: 'flex', gap: 0.5 }}>
						{[1, 2, 3].map((level) => (
							<Chip
								key={level}
								label="🌶️"
								clickable
								variant="outlined"
								sx={(theme) => (recipeInfo.spicy ?? 0) >= level ? {
									backgroundColor: alpha(theme.palette.spicy.main, 0.22),
									borderColor: theme.palette.spicy.main,
									'&:hover': { backgroundColor: alpha(theme.palette.spicy.main, 0.3) },
								} : {}}
								size="small"
								onClick={() => setSpicy(recipeInfo.spicy === level ? null : level)}
								aria-label={`Hetta ${level} av 3`}
							/>
						))}
					</Box>
				</Box>
				<Tooltip title="Ställer in om receptet ska visas som gram eller volymmått som standard">
					<FormControlLabel control={
						<Switch
							checked={ recipeInfo.defaultWeight ?? false }
							onChange={ (event) => setDefaultWeight(event.target.checked) }
						/>} label="Föredra gram" labelPlacement="bottom"/>
				</Tooltip>

				<TextField
					label="Beskrivning"
					value={ recipeInfo.description ?? "" }
					onChange={ (event) => setDescription(event.target.value) }
					multiline
					minRows={4}
					sx={{ mt: 2, width: '100%' }}
				/>
			</Box>
			<Box sx={{my: 2}} className="flex flex-row flex-wrap gap-2">
				<Tooltip
					title="Timmar kan anges genom format 1h20m (både h och m måste anges">
					<TextField
						label="Total tid"
						className="w-1/4 xl:w-1/8"
						value={ recipeInfo.totalTime ?? ""}
						onChange={ (event) => setTotalTime(parseTime(event.target.value, null) ?? event.target.value) }
						slotProps={{
							input: {
								endAdornment: <InputAdornment position="end">min</InputAdornment>
							},
							inputLabel: {
								shrink: true
							}
						}}
					/>
				</Tooltip>
				<Tooltip
					title="Timmar kan anges genom format 1h20m (både h och m måste anges">
					<TextField
						label="Aktiv tid"
						className="w-1/4 xl:w-1/8"
						value={ recipeInfo.activeTime ?? ""}
						onChange={ (event) => setActiveTime( parseTime(event.target.value, null) ?? event.target.value) }
						slotProps={{
							input: {
								endAdornment: <InputAdornment position="end">min</InputAdornment>
							},
							inputLabel: {
								shrink: true
							}
						}}
					/>
				</Tooltip>

				<Autocomplete<Cuisine & { inputValue?: string }>
					options={cuisines}
					className="w-1/4 xl:w-1/8"
					value={recipeInfo.cuisine ?? null}
					loading={isLoading}
					isOptionEqualToValue={(option, value) => option.id === value.id}
					getOptionLabel={(option) => option.name}
					filterOptions={(options, params) => {
						const filtered = filter(options, params)
						const name = params.inputValue.trim()
						if (name && !options.some(option => option.name.toLowerCase() === name.toLowerCase())) {
							filtered.push({ id: -1, name: `Skapa "${name}"`, inputValue: name })
						}
						return filtered
					}}
					onChange={async (_event, value) => {
						if (value?.inputValue) {
							const result = await addCuisine(value.inputValue)
							if (result.data) setCuisine(result.data)
							else showErrorAlert(result.error ?? 'Kunde inte skapa kök', 10000)
						} else {
							setCuisine(value)
						}
					}}
					renderInput={(params) => (
						<TextField {...params} label="Kök" required error={!!error}
							helperText={error ? 'Kunde inte hämta kök' : undefined} />
					)}
				/>

				<TagAutocomplete
					className="flex-1 min-w-0"
					label="Taggar"
					value={ recipeInfo.tags ?? [] }
					onChange={ setTags }
				/>

			</Box>
		</>
	)
}
