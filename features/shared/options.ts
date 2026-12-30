import type { Option } from "./search-select";

export function optionResults(request: Request, rows: Option[]) {
    const term = new URL(request.url).searchParams.get("q")?.trim().toLowerCase() ?? "";
    return Response.json(rows.filter(row => (row.label + " " + row.value).toLowerCase().includes(term)),
        { headers: { "Cache-Control": "private, no-store" } });
}
