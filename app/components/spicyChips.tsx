import Chip from '@mui/material/Chip'
import { alpha } from '@mui/material/styles'

export default function SpicyChips({ spicy }: { spicy?: number | null }) {
	if (spicy == null || spicy <= 0) return null

	return (
		<>
			{Array.from({ length: spicy }, (_, index) => (
				<Chip
					key={index}
					component="span"
					label="🌶️"
					size="small"
					variant="outlined"
					sx={(theme) => ({
						backgroundColor: alpha(theme.palette.spicy.main, 0.2),
						borderColor: theme.palette.spicy.main,
					})}
					aria-label={`Hetta ${spicy} av 3`}
				/>
			))}
		</>
	)
}
