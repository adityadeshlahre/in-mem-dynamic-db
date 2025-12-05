import express, { type Response, type Request } from "express";
import tableRouter from "./routes/table";
import rowColumnRouter from "./routes/rowsColumns";
import type { Table } from "./types/table";

export let inMemoryTable = new Map<string, Table>();

const app = express();
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
	res.json({
		msg: "ok",
	});
});

app.use("/api/table", tableRouter);
app.use("/api/table", rowColumnRouter);

app.listen(3000, () => {
	console.log("app is running at 3000");
});
