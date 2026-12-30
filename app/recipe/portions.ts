export function adjustPortions(current: number, step: number, direction: 1 | -1): number {
	return Math.max(1, current + step * direction)
}
