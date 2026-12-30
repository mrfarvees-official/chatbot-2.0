import { countryCodes } from "@/features/auth/schema";
import { optionResults } from "@/features/shared/options";

const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countries = countryCodes.map(value => ({ value, label: regions.of(value) ?? value }))
    .sort((a, b) => a.label.localeCompare(b.label, "en"));

export function GET(request: Request) {
    return optionResults(request, countries);
}
