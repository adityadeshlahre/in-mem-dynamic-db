import { Router, type Request, type Response } from "express";
import { inMemoryTable } from "..";
import type { Table } from "../types/table";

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

		for (const key of Object.keys(rowData)) {
			if (!table.columns.includes(key)) {
				return res.status(400).json({
					msg: `invalid column: ${key}`,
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
	const { column } = req.body as { column: string };

	try {
		if (!column) {
			return res.status(400).json({
				msg: "Column name is required",
			});
		}

		const table = inMemoryTable.get(id as string);

		if (!table) {
			return res.status(404).json({
				msg: "Table not found",
			});
		}

		if (table.columns.includes(column)) {
			return res.status(409).json({
				msg: "Column already exists",
			});
		}

		table.columns.push(column);

		table.rows = table.rows.map((row) => ({
			...row,
			[column]: null,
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
