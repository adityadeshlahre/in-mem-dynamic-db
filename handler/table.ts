export function updateRow<T>(row: T, updates: Partial<T>): T {
	return { ...row, updates };
}
