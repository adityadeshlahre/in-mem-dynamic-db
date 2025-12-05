import { Router, type Request, type Response } from "express";
import { inMemoryTable } from "..";
import type { Table } from "../types/table";

const router = Router();

router.get("/", (req: Request, res: Response) => {
	const table = Array.from(inMemoryTable.values());
	res.json(table);
});

router.post("/", (req: Request, res: Response) => {
	try {
		const { id, name, columns } = req.body as {
			id: string;
			name: string;
			columns: { name: string; type: "string" | "number" | "boolean" }[];
		};

		if (!id) {
			return res.status(400).json({
				msg: "Id is required bro",
			});
		}

		if (!name) {
			return res.status(400).json({
				msg: "Name is required bro",
			});
		}

		if (!Array.isArray(columns)) {
			return res.status(400).json({ msg: "Columns must be an array" });
		}

		if (inMemoryTable.has(id)) {
			return res.status(409).json({
				msg: "Table alreay exisits",
			});
		}

		const newTable: Table = {
			id,
			name,
			columns,
			rows: [],
		};

		inMemoryTable.set(id, newTable);
		return res.status(201).json(newTable);
	} catch (error) {
		console.error("Error creating table:", error);

		return res.status(500).json({
			msg: "Error create new table",
		});
	}
});

router.get("/:id", (req: Request, res: Response) => {
	const { id } = req.params;

	try {
		if (!id) {
			return res.status(400).json({
				msg: "Id is required bro",
			});
		}

		const table = inMemoryTable.get(id as string);

		if (!table) {
			return res.status(404).json({ message: "Table not found" });
		}

		res.json(table);
	} catch (error) {
		console.error(`Error getting table with ${id}`, error);
		return res.status(500).json({
			msg: `Error getting table with ${id}`,
		});
	}
});

router.patch("/:id", (req: Request, res: Response) => {
	const { id } = req.params;
	const { name } = req.body as Partial<Table>;

	try {
		const table = inMemoryTable.get(id as string);

		if (!table) {
			return res.status(404).json({ message: "Table not found" });
		}

		if (name) {
			table.name = name;
		}

		inMemoryTable.set(id as string, table as Table);

		return res.json(table);
	} catch (error) {
		console.error("Error patching table ", error);
		return res.status(500).json({
			msg: "Error patching table",
		});
	}
});

router.delete("/:id", (req: Request, res: Response) => {
	const { id } = req.params;

	try {
		if (!inMemoryTable.has(id as string)) {
			return res.status(404).json({ message: "Table not found" });
		}

		inMemoryTable.delete(id as string);

		return res.json({ message: "Table deleted successfully" });
	} catch (error) {
		console.error("Error deleting table", error);
		return res.status(500).json({
			msg: "Error deleteing table",
		});
	}
});

export default router;
