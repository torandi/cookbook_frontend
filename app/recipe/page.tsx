'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Button from '@mui/material/Button';
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined';

import { addView } from '@/app/backend/view';
import ViewDialog from '@/app/components/viewDialog';
import { showErrorAlert, showSuccessAlert } from '@/app/ui/alert-state';
import RecipeSearch from './recipeSearch';
import { emptyFilters, parseRange, toSavedFilters } from './search';

function RecipeListContent() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const [filters, setFilters] = useState(() => emptyFilters(searchParams?.get('search') ?? ''));
	const [dialogOpen, setDialogOpen] = useState(false);

	// Sync search input if URL param changes (e.g. navigating from global search)
	useEffect(() => {
		setFilters(current => ({ ...current, search: searchParams?.get('search') ?? '' }));
	}, [searchParams]);

	const valid = parseRange(filters.minTime, filters.maxTime).valid &&
		(filters.minSpicy === null || filters.maxSpicy === null || filters.minSpicy <= filters.maxSpicy);

	const saveAsView = async (name: string, showInTopMenu: boolean) => {
		const { data, error } = await addView({ name, showInTopMenu, filters: toSavedFilters(filters) });
		if (!data) {
			showErrorAlert(error ?? 'Kunde inte spara vyn');
			return false;
		}
		showSuccessAlert(`Vyn "${data.name}" sparad`);
		router.push(`/view/${data.id}`);
		return true;
	};

	return (
		<>
			<RecipeSearch
				title="Receptsamling"
				filters={filters}
				onChange={setFilters}
				expandedActions={
					<Button size="small" variant="outlined" startIcon={<BookmarkAddOutlinedIcon />}
						disabled={!valid} onClick={() => setDialogOpen(true)}>
						Spara som vy
					</Button>
				}
			/>
			{dialogOpen && (
				<ViewDialog title="Spara som vy" onClose={() => setDialogOpen(false)} onSubmit={saveAsView} />
			)}
		</>
	);
}

export default function Page() {
	return (
		<Suspense>
			<RecipeListContent />
		</Suspense>
	);
}
