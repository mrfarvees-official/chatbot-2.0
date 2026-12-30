import { test } from "node:test";
import assert from "node:assert/strict";

process.env.DB_PROVIDER = "sqlite";
process.env.DB_DRIVER = "sqlite";
process.env.DB_URL = ":memory:";
process.env.DATABASE_URL = ":memory:";

const { db,dbDialect } = await import("../lib/db.ts");
const { createMigrator } = await import("../db/migrate.ts");


const { saveCustomer,listCustomers } = await import("../features/parent/customers/service.ts");
const { savePlan,listPlans } = await import("../features/parent/plans/service.ts");
const { saveProfile,listProfiles } = await import("../features/parent/billing-profiles/service.ts");
const { subscribe,listPrices,changeSubscription,listSubscriptions } = await import("../features/parent/subscriptions/service.ts");
const { invite,listInviteRoles,acceptInvite,listInvites,revokeInvite } = await import("../features/parent/invites/service.ts");
const { listWorkspaces,listApplications,workspaceSubscriptions } = await import('../features/workspaces/server/workspaces.service.ts');

test("parent management, rollback and tenant isolation", async t => {
    t.after(() => db.destroy());
    assert.equal(dbDialect,'sqlite');
    const m = createMigrator(db,'sqlite');
    const r = await m.migrateToLatest();if(r.error)throw r.error;
    for(let i = 0;i<4;i++){const down = await m.migrateDown();if(down.error)throw down.error}
    const again = await m.migrateToLatest();if(again.error)throw again.error;

    const { createWorkspaceOwner } = await import('../features/auth/server/create-workspace-owner.ts');
    const owner = await db.transaction().execute(trx => createWorkspaceOwner(trx, {firstName: "Parent", lastName: null, tenantName: "Parent", email: "admin@example.com", countryCode: "LK", website: null}, "unused", "parent", new Date().toISOString(), false));
    assert.equal((await listCustomers()).length, 0);
    const customer = {name: "Firm", country: "LK", email: "firm@example.com", status: "active"};
    await saveCustomer(customer);
    const tenant = (await listCustomers())[0].id;
    const { saveWorkspace, customerDetails } = await import("../features/parent/customers/detail.service.ts");
    const parent = await db.selectFrom("tenants").select("id").where("slug", "=", "parent").executeTakeFirstOrThrow();
    assert.equal(await customerDetails(parent.id), undefined);
    await assert.rejects(saveCustomer({...customer, id: parent.id}));
    await saveWorkspace({tenant, display: "Firm", support: "", currency: "USD", zone: "UTC", locale: "en"}, owner);
    assert.equal((await customerDetails(tenant)).branding.display_name, "Firm");
    await saveProfile({tenant, name: "Firm", email: "finance@example.com", currency: "USD", telephone: "", vat: ""});
    assert.equal((await listProfiles()).length, 1);
    await savePlan({name: "Team", slug: "team", amount: "10.50", currency: "USD", description: "", cycle: "monthly", status: "active"});
    const price = (await listPrices())[0].id;
    assert.equal((await listPlans()).length, 1);
    await subscribe({tenant, price});
    await assert.rejects(subscribe({tenant, price}));
    const id = (await listSubscriptions())[0].id;
    for(const status of ["paused", "active", "cancelled"])await changeSubscription({id, status});

    await db.insertInto('roles').values({tenant_id: tenant, scope_id: tenant, name: "Test member", slug: "test-member", scope: "tenant"}).execute();
    const role = (await listInviteRoles())[0].id;
    const recipient = {email: "member@example.com", id: await db.transaction().execute(trx => createWorkspaceOwner(trx, {firstName: "Member", lastName: null, tenantName: "Other", email: "member@example.com", countryCode: "LK", website: null}, "unused", "other", new Date().toISOString(), false))};
    const data = {email: recipient.email, role};
    const revoked = await invite(data, owner);
    await revokeInvite({id:(await listInvites())[0].id}, owner);
    await assert.rejects(acceptInvite(revoked, recipient));
    const token = await invite(data, owner);
    await assert.rejects(acceptInvite(token, {id: owner, email: "admin@example.com"}));
    await acceptInvite(token, recipient);
    await assert.rejects(acceptInvite(token, recipient));
    assert.equal((await listWorkspaces(recipient.id)).length, 2);
    assert.equal((await listWorkspaces(owner)).length, 0);
    await listApplications(recipient.id);await workspaceSubscriptions(recipient.id);
});
