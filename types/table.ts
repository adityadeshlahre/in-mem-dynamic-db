export type ColumnType = "string" | "number" | "boolean";

export interface Column {
	name: string;
	type: ColumnType;
}

export interface Table {
	id: string;
	name: string;
	columns: Column[];
	rows: Record<string, any>[];
}

type RowUpdate = Partial<Record<string, any>>;
