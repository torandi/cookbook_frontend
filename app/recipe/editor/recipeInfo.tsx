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

export const RecipeInfoInput = () => {
	const recipeInfo = useRecipeEditorStore(
	 useShallow( state =>
		({
		 name: state.recipe.name,
		 description: state.recipe.description,
		 portions: state.recipe.portions,
		 defaultWeight: state.recipe.defaultWeight,
		 activeTime: state.recipe.activeTime,
		 totalTime: state.recipe.totalTime,
		 portionName: state.recipe.portionName,
		 tags: state.recipe.tags,
		 cuisine: state.recipe.cuisine,
		}))
	)
	const setName = useRecipeEditorStore( state => state.setName )
	const setDescription = useRecipeEditorStore( state => state.setDescription )
	const setPortions = useRecipeEditorStore( state => state.setPortions )
	const setPortionName = useRecipeEditorStore( state => state.setPortionName )
	const setActiveTime = useRecipeEditorStore( state => state.setActiveTime );
	const setTotalTime = useRecipeEditorStore( state => state.setTotalTime );
	const setDefaultWeight = useRecipeEditorStore( state => state.setDefaultWeight )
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
					className="w-1/2"
					value={ recipeInfo.name ?? "" }
					onChange={ (event) => setName(event.target.value) }
				/>
				<TextField
					label={ capitalize(recipeInfo.portionName) }
					value={ recipeInfo.portions ?? "" }
					className="w-1/8"
					onChange={ (event) => {
						setPortions(intOrDefault(event.target.value, null))
					}}
					sx={{mx: 2}}
					slotProps={{
						htmlInput: {
							className: 'text-right'
						}
					}}
				/>
				<TextField
					label="Portions-enhet"
					value={ recipeInfo.portionName }
					className="w-1/8"
					onChange={ (event) => setPortionName(event.target.value) }
				/>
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
					sx={{ minWidth: 200 }}
					options={cuisines}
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
					className="w-1/2 xl:w-full"
					sx={{ ml: 5 }}
					label="Taggar"
					value={ recipeInfo.tags ?? [] }
					onChange={ setTags }
				/>

			</Box>
		</>
	)
}
