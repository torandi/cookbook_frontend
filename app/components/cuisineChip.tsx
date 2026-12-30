import Chip from '@mui/material/Chip'
import PublicRoundedIcon from '@mui/icons-material/PublicRounded'
import type { Cuisine } from '@/app/backend/cuisine'

export default function CuisineChip({ cuisine }: { cuisine: Cuisine }) {
	return (
		<Chip
			icon={<PublicRoundedIcon />}
			label={`${cuisine.name}`}
			size="small"
			sx={{ bgcolor: '#ffc107', color: '#212121', fontWeight: 600, mr: 0.75, '& .MuiChip-icon': { color: 'inherit' } }}
		/>
	)
}
