import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    Decimal,
    CurrencyCode,
    TimestampColumns,
} from "../types/common";

import type {
    BillingCycle,
    BillingProvider,
} from "../types/enums";

export interface PlanPricesTable extends TimestampColumns {
    id: GeneratedID;

    plan_id: ID;

    currency: CurrencyCode;

    amount: Decimal;

    billing_cycle: BillingCycle;

    billing_provider: BillingProvider | null;
    provider_price_id: string | null;

    is_active: Generated<boolean>;
}

export type PlanPrice = Selectable<PlanPricesTable>;
export type NewPlanPrice = Insertable<PlanPricesTable>;
export type PlanPriceUpdate = Updateable<PlanPricesTable>;