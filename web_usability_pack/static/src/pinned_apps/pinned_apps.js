/* Copyright 2026 Biricon IT Services GmbH
 * License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl). */

import { reactive } from "@odoo/owl";
import { session } from "@web/session";
import { user } from "@web/core/user";
import { features } from "../features";

const config = session.web_usability_pack || {};

/**
 * The apps this user pinned to the top bar (technical names of the menus, in
 * the order of pinning). Shared by the app tiles and the navigation bar.
 */
export const pinnedState = reactive({
    names: [...(config.pinned_apps_list || [])],
});

export function isPinned(app) {
    return !!app.xmlid && pinnedState.names.includes(app.xmlid);
}

/**
 * Pin or unpin an app. The bar changes at once; the choice is saved with the
 * user, so it is the same on every device. If saving fails the old state is
 * put back.
 */
export async function togglePin(orm, app) {
    if (!features.pinnedApps || !app.xmlid) {
        return;
    }
    const before = [...pinnedState.names];
    pinnedState.names = isPinned(app)
        ? before.filter((name) => name !== app.xmlid)
        : [...before, app.xmlid];
    try {
        await orm.write("res.users", [user.userId], {
            web_pinned_apps: pinnedState.names.join(","),
        });
    } catch (error) {
        pinnedState.names = before;
        throw error;
    }
}

/**
 * Move a pinned app to the place of another one (drag and drop in the bar).
 * Saved with the user like pinning itself.
 */
export async function movePin(orm, name, targetName) {
    const before = [...pinnedState.names];
    const from = before.indexOf(name);
    const to = before.indexOf(targetName);
    if (!features.pinnedApps || from < 0 || to < 0 || from === to) {
        return;
    }
    const names = [...before];
    names.splice(from, 1);
    names.splice(to, 0, name);
    pinnedState.names = names;
    try {
        await orm.write("res.users", [user.userId], { web_pinned_apps: names.join(",") });
    } catch (error) {
        pinnedState.names = before;
        throw error;
    }
}
