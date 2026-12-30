import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    GeneratedID,
    GeneratedBoolean,
    AuditableColumns,
    GeneratedJsonColumn,
    JsonObject,
} from "../types/common";

import type { PlanStatus } from "../types/enums";

import type {
    TenantFeatureFlags,
} from "../types/configuration";

export interface PlansTable extends AuditableColumns {
    id: GeneratedID;

    name: string;
    slug: string;
    description: string | null;

    trial_days: Generated<number>;

    features: GeneratedJsonColumn<
        Partial<TenantFeatureFlags>
    >;

    metadata: GeneratedJsonColumn<JsonObject>;

    is_public: GeneratedBoolean;
    is_listed: GeneratedBoolean;
    is_default: Generated<boolean>;

    sort_order: Generated<number>;

    status: Generated<PlanStatus>;
}

export type Plan = Selectable<PlansTable>;
export type NewPlan = Insertable<PlansTable>;
export type PlanUpdate = Updateable<PlansTable>;