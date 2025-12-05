import { Router, type Request, type Response } from "express";
import { inMemoryTable } from "..";
import type { Column, Table } from "../types/table";

const router = Router();

router.post("/:id/rows", (req: Request, res: Response) => {
	const { id } = req.params;
	const rowData = req.body as Record<string, any>;

	try {
		const table = inMemoryTable.get(id as string);

		if (!table) {
			return res.status(404).json({ msg: "table not found" });
		}

		if (!rowData || Object.keys(rowData).length === 0) {
			return res.status(400).json({ msg: "row data is required" });
		}

		for (const column of table.columns) {
			const value = rowData[column.name];

			if (value === undefined) {
				return res.status(400).json({
					msg: `Missing value for column: ${column.name}`,
				});
			}

			if (typeof value !== column.type) {
				return res.status(400).json({
					msg: `Invalid type for column '${column.name}'. Expected ${column.type}`,
				});
			}
		}

		table.rows.push(rowData);
		inMemoryTable.set(id as string, table);

		return res.status(201).json({
			msg: "row inserted successfully",
			row: rowData,
		});
	} catch (error) {
		console.error("error inserting row", error);
		return res.status(500).json({
			msg: "error inserting row",
		});
	}
});

router.post("/:id/columns", (req: Request, res: Response) => {
	const { id } = req.params;
	const { name, type } = req.body as {
		name: string;
		type: "string" | "number" | "boolean";
	};

	try {
		if (!name || !type) {
			return res.status(400).json({
				msg: "Column name and type are required",
			});
		}

		const table = inMemoryTable.get(id as string);

		if (!table) {
			return res.status(404).json({
				msg: "Table not found",
			});
		}

		if (table.columns.some((col: Column) => col.name === name)) {
			return res.status(409).json({
				msg: "Column already exists",
			});
		}

		table.columns.push({ name, type });

		table.rows = table.rows.map((row) => ({
			...row,
			[name]: null,
		}));

		inMemoryTable.set(id as string, table);

		return res.status(201).json({
			msg: "column added successfully",
			table,
		});
	} catch (error) {
		console.error("error adding column", error);
		return res.status(500).json({
			msg: "error adding column",
		});
	}
});

router.delete("/:id/columns/:columnName", (req: Request, res: Response) => {
	const { id, columnName } = req.params;

	try {
		const table = inMemoryTable.get(id as string);

		if (!table) {
			return res.status(404).json({ msg: "table not found" });
		}

		const columnIndex = table.columns.findIndex(
			(col) => col.name === columnName,
		);

		if (columnIndex === -1) {
			return res.status(404).json({ msg: "column not found" });
		}

		table.columns.splice(columnIndex, 1);

		table.rows = table.rows.map((row) => {
			const newRow = { ...row };
			if ((columnName as string) in newRow) {
				delete newRow[columnName as string];
			}
			return newRow;
		});

		inMemoryTable.set(id as string, table);

		return res.json({
			msg: "column deleted successfully",
			table,
		});
	} catch (error) {
		console.error("Error deleting column", error);
		return res.status(500).json({ msg: "Error deleting column" });
	}
});

router.get("/:id/rows", (req: Request, res: Response) => {
	const { id } = req.params;

	const page = Number(req.query.page) || 1;
	const limit = Number(req.query.limit) || 10;

	try {
		const table = inMemoryTable.get(id as string);

		if (!table) {
			return res.status(404).json({ msg: "table not found" });
		}

		const startIndex = (page - 1) * limit;
		const endIndex = startIndex + limit;

		const paginatedRows = table.rows.slice(startIndex, endIndex);

		return res.json({
			page,
			limit,
			totalRows: table.rows.length,
			totalPages: Math.ceil(table.rows.length / limit),
			rows: paginatedRows,
		});
	} catch (error) {
		console.error("error fetching rows", error);
		return res.status(500).json({
			msg: "error fetching rows",
		});
	}
});

export default router;
