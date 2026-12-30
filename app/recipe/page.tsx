'use client';

import { Suspense, useState, useEffect, useMemo } from 'react';
import { filterRecipes } from '@/app/types/recipe';	
import FullCard from '@/app/components/fullcard';
import { useRouter, useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Autocomplete from '@mui/material/Autocomplete';
import ButtonBase from '@mui/material/ButtonBase';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Rating from '@mui/material/Rating';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { useRecipes } from '@/app/backend/recipe';
import { formatTime } from '@/app/utils';
import TagAutocomplete from '@/app/components/tagAutocomplete';
import type { TagType } from '@/app/types/tag';
import CuisineChip from '@/app/components/cuisineChip';
import { parseRange, refineRecipeSearch, shuffleRecipes, type RecipeSort } from './search';

function RecipeListContent() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const [search, setSearch] = useState(searchParams?.get('search') ?? '');
	const [selectedTags, setSelectedTags] = useState<TagType[]>([]);
	const [excludedTags, setExcludedTags] = useState<TagType[]>([]);
	const [cuisineId, setCuisineId] = useState<number | null>(null);
	const [minTime, setMinTime] = useState('');
	const [maxTime, setMaxTime] = useState('');
	const [activeTime, setActiveTime] = useState(false);
	const [spicyRange, setSpicyRange] = useState<{ min: number | null, max: number | null }>({ min: null, max: null });
	const [minimumScores, setMinimumScores] = useState<Record<string, number | null>>({});
	const [sort, setSort] = useState<RecipeSort>('random');
	const [groupByCuisine, setGroupByCuisine] = useState(false);
	const [collapsedCuisines, setCollapsedCuisines] = useState<Set<number>>(() => new Set());
	const { recipes, isLoading, error } = useRecipes();
	const randomOrder = useMemo(() => shuffleRecipes(recipes), [recipes]);
	const cuisines = useMemo(() => [...new Map(recipes.map(recipe =>
		[recipe.cuisine.id, recipe.cuisine]
	)).values()].sort((a, b) => a.name.localeCompare(b.name, 'sv')), [recipes]);
	const scorePeople = useMemo(() => [...new Map(
		recipes.flatMap(recipe => recipe.scores ?? []).map(score => [score.id, score])
	).values()].sort((a, b) => a.name.localeCompare(b.name, 'sv')), [recipes]);

	// Sync search input if URL param changes (e.g. navigating from global search)
	useEffect(() => {
		setSearch(searchParams?.get('search') ?? '');
	}, [searchParams]);

	const timeRange = parseRange(minTime, maxTime);
	const spicyRangeValid = spicyRange.min === null || spicyRange.max === null || spicyRange.min <= spicyRange.max;
	const filtered = timeRange.valid && spicyRangeValid
		? refineRecipeSearch(filterRecipes(recipes, search, selectedTags), randomOrder, {
			excludedTags, cuisineId, minTime: timeRange.min, maxTime: timeRange.max,
			activeTime, minSpicy: spicyRange.min, maxSpicy: spicyRange.max, minimumScores, sort, groupByCuisine,
		})
		: [];
	const totalCount = recipes.length;
	const filteredCount = filtered.length;
	const hasMinimumScoreFilter = Object.values(minimumScores).some(score => score !== null);

	const updateSpicyRange = (bound: 'min' | 'max', value: number | null) => {
		setSpicyRange(current => ({ ...current, [bound]: value }));
	};

	const toggleCuisine = (id: number) => {
		setCollapsedCuisines(current => {
			const next = new Set(current);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	return (
		<Box sx={{ p: { xs: 1, sm: 2 }, maxWidth: 900, mx: 'auto' }}>
			<FullCard
				sx={{
					mb: 2,
					background:
						'linear-gradient(135deg, rgba(37,99,235,0.09) 0%, rgba(14,165,233,0.14) 55%, rgba(16,185,129,0.12) 100%)',
				}}
				className="w-full"
			>
				<Stack spacing={2}>
					<Stack
						direction={{ xs: 'column', sm: 'row' }}
						spacing={1.5}
						sx={{
							alignItems: { sm: 'center' },
							justifyContent: 'space-between',
						}}>
						<Stack
							direction="row"
							spacing={1.25}
							sx={{ alignItems: 'center' }}>
							<Avatar
								sx={{
									bgcolor: 'primary.main',
									width: 42,
									height: 42,
									boxShadow: '0 6px 16px rgba(37, 99, 235, 0.35)',
								}}
							>
								<RestaurantMenuRoundedIcon fontSize="small" />
							</Avatar>
							<Box>
								<Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
									Receptsamling
								</Typography>
								<Typography color="text.secondary">
								</Typography>
							</Box>
						</Stack>
						<Chip
							icon={<MenuBookRoundedIcon />}
							label={`${filteredCount} av ${totalCount} recept`}
							color="primary"
							variant="filled"
							sx={{
								fontWeight: 600,
								alignSelf: { xs: 'flex-start', sm: 'center' },
								display: { xs: 'none', sm: 'flex' },
							}}
						/>
					</Stack>
					<Box className="flex flex-col md:flex-row gap-2">
						<TextField
							label="Sök recept"
							value={search}
							onChange={e => setSearch(e.target.value)}
							autoFocus
							fullWidth
							size="small"
							className="w-full md:w-1/2"
							slotProps={{
								input: {
									startAdornment: (
										<InputAdornment position="start">
											<SearchRoundedIcon color="primary" fontSize="small" />
										</InputAdornment>
									),
								},
							}}
							sx={{
								'& .MuiOutlinedInput-root': {
									bgcolor: 'rgba(255,255,255,0.82)',
									backdropFilter: 'blur(6px)',
									borderRadius: 2,
								},
							}}
						/>
						<TagAutocomplete
							label="Taggar"
							value={selectedTags}
							onChange={setSelectedTags}
							creatable={false}
							className="w-full md:w-1/2"
							size="small"
							sx={{
								'& .MuiOutlinedInput-root': {
									bgcolor: 'rgba(255,255,255,0.82)',
									backdropFilter: 'blur(6px)',
									borderRadius: 2,
								},
							}}
						/>
					</Box>
					<Box className="flex flex-col md:flex-row gap-2">
						<TagAutocomplete
							label="Uteslut taggar"
							value={excludedTags}
							onChange={setExcludedTags}
							creatable={false}
							className="w-full md:w-1/2"
							size="small"
						/>
						<Autocomplete
							options={cuisines}
							value={cuisines.find(cuisine => cuisine.id === cuisineId) ?? null}
							onChange={(_, cuisine) => setCuisineId(cuisine?.id ?? null)}
							isOptionEqualToValue={(option, value) => option.id === value.id}
							getOptionLabel={option => option.name}
							renderInput={params => <TextField {...params} label="Kök" />}
							className="w-full md:w-1/2"
							size="small"
						/>
					</Box>
					<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
						<TextField label="Tid från (min)" type="number" size="small" value={minTime}
							onChange={e => setMinTime(e.target.value)} error={!timeRange.valid}
							slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ width: 140 }} />
						<TextField label="Tid till (min)" type="number" size="small" value={maxTime}
							onChange={e => setMaxTime(e.target.value)} error={!timeRange.valid}
							slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ width: 140 }} />
						<Tooltip title="Klicka för att växla mellan total tid och aktiv tid" describeChild>
							<ToggleButton
								value="activeTime"
								selected={activeTime}
								onChange={() => setActiveTime(current => !current)}
								size="small"
								sx={{ textTransform: 'none', minWidth: 100 }}
							>
								{activeTime ? 'Aktiv tid' : 'Total tid'}
							</ToggleButton>
						</Tooltip>
					</Box>
					<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
						{([
							{ label: 'Hetta från', bound: 'min' as const },
							{ label: 'Hetta till', bound: 'max' as const },
						]).map(({ label, bound }) => (
							<Box key={label}>
								<Typography variant="caption" color={spicyRangeValid ? 'text.secondary' : 'error'}>
									{label}
								</Typography>
								<ToggleButtonGroup
									exclusive
									value={spicyRange[bound]}
									onChange={(_, selected: number | null) => updateSpicyRange(bound, selected)}
									aria-label={label}
									size="small"
									sx={{ display: 'flex', '& .MuiToggleButton-root': { textTransform: 'none', px: 1 } }}
								>
									{[0, 1, 2, 3].map(level => (
										<ToggleButton key={level} value={level}
											aria-label={level === 0 ? 'Ingen hetta' : `Hetta ${level} av 3`}>
											{level === 0 ? 'Ingen hetta' : '🌶️'.repeat(level)}
										</ToggleButton>
									))}
								</ToggleButtonGroup>
							</Box>
						))}
					</Box>
					{scorePeople.length > 0 && (
						<Box>
							<Tooltip title="Klicka på en stjärna för att filtrera" describeChild>
								<Typography variant="caption" color="text.secondary">Betyg</Typography>
							</Tooltip>
							<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
								{scorePeople.map(person => (
									<Box key={person.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
										<Typography>{person.name}</Typography>
										<Rating
											name={`minimum-score-${person.id}`}
											value={minimumScores[person.id] ?? null}
											getLabelText={value => `${person.name}: minst ${value} av 5`}
											onChange={(_, value) => setMinimumScores(current => ({
												...current,
												[person.id]: value,
											}))}
										/>
									</Box>
								))}
								<Button
									disabled={!hasMinimumScoreFilter}
									onClick={() => setMinimumScores({})}
								>
									Rensa
								</Button>
							</Box>
						</Box>
					)}
					{!timeRange.valid && (
						<Alert severity="error">
							Ange giltiga heltal för tid och kontrollera att från inte är större än till.
						</Alert>
					)}
					{!spicyRangeValid && (
						<Alert severity="error">
							Hetta från kan inte vara större än hetta till.
						</Alert>
					)}
					<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
						<TextField select label="Sortera efter" size="small" value={sort}
							onChange={e => setSort(e.target.value as RecipeSort)} sx={{ minWidth: 180 }}>
							<MenuItem value="random">Slumpmässigt</MenuItem>
							<MenuItem value="name">Namn</MenuItem>
							<MenuItem value="time">Total tid</MenuItem>
						</TextField>
						<FormControlLabel control={<Switch checked={groupByCuisine}
							onChange={e => setGroupByCuisine(e.target.checked)} />} label="Gruppera efter kök" />
					</Box>
				</Stack>
			</FullCard>
			{isLoading && (
				<Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
					<Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
						<CircularProgress size={24} />
						<Typography color="text.secondary">Laddar recept...</Typography>
					</Stack>
				</Box>
			)}
			{error && (
				<Alert severity="error" sx={{ mb: 2 }}>
					Kunde inte hämta recept
				</Alert>
			)}
			{!isLoading && !error && (
				<FullCard sx={{ overflow: 'hidden' }} className="w-full">
					<List sx={{ py: 0 }}>
					{filtered.map((recipe, index) => (
						<Box key={recipe.id}>
							{groupByCuisine && (index === 0 || filtered[index - 1].cuisine.id !== recipe.cuisine.id) && (
								<Box sx={{ pt: 1 }}>
									<Box component="h2" sx={{ m: 0 }}>
										<ButtonBase
											aria-expanded={!collapsedCuisines.has(recipe.cuisine.id)}
											onClick={() => toggleCuisine(recipe.cuisine.id)}
											sx={{
												width: '100%', px: 2, py: 1, justifyContent: 'space-between', textAlign: 'left',
												'&:hover': { bgcolor: 'action.hover' },
												'&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
											}}
										>
											<Typography component="span" variant="subtitle1" sx={{ fontWeight: 700 }}>
												{recipe.cuisine.name}
											</Typography>
											{collapsedCuisines.has(recipe.cuisine.id) ? <ChevronRightRoundedIcon /> : <ExpandMoreRoundedIcon />}
										</ButtonBase>
									</Box>
									<Divider sx={{ mx: 2 }} />
								</Box>
							)}
							{(!groupByCuisine || !collapsedCuisines.has(recipe.cuisine.id)) && (
							<>
							<ListItemButton
								onClick={() => router.push(`/recipe/${recipe.id}`)}
								sx={{
									py: 1.5,
									pl: groupByCuisine ? { xs: 3, sm: 4 } : 2,
									borderRadius: 1,
									'&:hover': {
										bgcolor: 'rgba(59,130,246,0.10)',
									},
								}}
							>
								<Box
									sx={{
										display: 'flex',
										justifyContent: 'space-between',
										alignItems: 'flex-start',
										gap: 2,
										width: '100%',
									}}
								>
									<Box sx={{ minWidth: 0, flex: 1 }}>
										<ListItemText
											primary={<>
												{recipe.name}
												{recipe.spicy != null && recipe.spicy > 0 && (
													<span role="img" aria-label={`Hetta ${recipe.spicy} av 3`}>
														{'🌶️'.repeat(recipe.spicy)}
													</span>
												)}
											</>}
											secondary={recipe.description?.trim() ?? ''}
											slotProps={{
												primary: {
													sx: { fontWeight: 600, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 },
												},
												secondary: {
													sx: { color: 'text.secondary' },
												},
											}}
										/>
										<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
											<CuisineChip cuisine={recipe.cuisine} />
											{recipe.tags?.map(tag => (
												<Chip
													key={tag.id}
													label={tag.name}
													size="small"
													sx={{
														backgroundColor: tag.color,
														color: (theme) => theme.palette.getContrastText(tag.color),
													}}
												/>
											))}
										</Box>
									</Box>
									{Boolean(recipe.scores?.length) && (
										<Stack spacing={0.2} sx={{ alignSelf: 'center', flexShrink: 0, width: { xs: 90, sm: 130 } }}>
											{recipe.scores?.map(score => (
												<Typography
													key={score.id}
													component="div"
													variant="caption"
													color="text.secondary"
													sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}
												>
													<Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
														{score.name}:
													</Box>
													<Box component="span" sx={{ ml: 0.5, fontVariantNumeric: 'tabular-nums' }}>{score.score}</Box>
													<StarRoundedIcon titleAccess="av 5" sx={{ fontSize: '1.25em', ml: 0.25, color: '#faaf00' }} />
												</Typography>
											))}
										</Stack>
									)}
									{/* Fixed width, also when empty, keeps the score column aligned between recipes */}
									{(recipe.totalTime != null || recipe.activeTime != null || Boolean(recipe.scores?.length)) && (
										<Stack
											spacing={0.2}
											sx={{
												textAlign: 'right',
												flexShrink: 0,
												width: 130,
												alignSelf: 'center',
											}}
										>
											{recipe.totalTime != null && (
												<Box>
													<Typography variant="caption" color="text.secondary" sx={{ fontWeight: 400 }}>
														Total tid:&nbsp;
													</Typography>
													<Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
														{formatTime(recipe.totalTime)}
													</Typography>
												</Box>
											)}
											{recipe.activeTime != null && (
												<Box>
													<Typography variant="caption" color="text.secondary" sx={{ fontWeight: 400 }}>
														Aktiv tid:&nbsp;
													</Typography>
													<Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
														{formatTime(recipe.activeTime)}
													</Typography>
												</Box>
											)}
										</Stack>
									)}
								</Box>
							</ListItemButton>
							{index < filtered.length - 1 &&
								(!groupByCuisine || filtered[index + 1].cuisine.id === recipe.cuisine.id) && (
								<Divider component="div" sx={{ ml: groupByCuisine ? 2 : 0 }} />
							)}
							</>
							)}
						</Box>
						))}
						{filtered.length === 0 && (
							<Box sx={{ py: 7, px: 3, textAlign: 'center' }}>
								<Typography variant="h6" sx={{ fontWeight: 700, mb: 0.75 }}>
									Inga recept hittades
								</Typography>
								<Typography color="text.secondary">
									Testa ett annat sökord eller rensa sökningen.
								</Typography>
							</Box>
						)}
					</List>
				</FullCard>
			)}
		</Box>
	);
}

export default function Page() {
	return (
		<Suspense>
			<RecipeListContent />
		</Suspense>
	);
}

