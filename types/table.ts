export interface Table {
	id: string;
	name: string;
	columns: string[];
	rows: Record<string, any>[];
}

type RowUpdate = Partial<Record<string, any>>;
