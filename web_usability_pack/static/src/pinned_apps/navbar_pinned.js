/* Copyright 2026 Biricon IT Services GmbH
 * License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl). */

import { useState } from "@odoo/owl";
import { patch } from "@web/core/utils/patch";
import { useService } from "@web/core/utils/hooks";
import { NavBar } from "@web/webclient/navbar/navbar";
import { getWebIconData } from "@web_responsive/components/apps_menu_tools.esm";
import { _t } from "@web/core/l10n/translation";
import { features } from "../features";
import { movePin, pinnedState, togglePin } from "./pinned_apps";

patch(NavBar.prototype, {
    setup() {
        super.setup(...arguments);
        this.pinned = useState(pinnedState);
        this.pinDrag = useState({ dragging: null, over: null });
        this.pinOrm = useService("orm");
    },

    /** The pinned apps that still exist and that this user may open. */
    get pinnedApps() {
        if (!features.pinnedApps || this.ui.isSmall) {
            return [];
        }
        const apps = this.menuService.getApps();
        return this.pinned.names
            .map((name) => apps.find((app) => app.xmlid === name))
            .filter(Boolean);
    },

    get pinUnpinHint() {
        return _t("right click to remove");
    },

    pinnedIcon(app) {
        return getWebIconData(app);
    },

    onPinnedDragStart(ev, app) {
        this.pinDrag.dragging = app.xmlid;
        ev.dataTransfer.effectAllowed = "move";
        ev.dataTransfer.setData("text/plain", app.xmlid);
    },

    onPinnedDragOver(ev, app) {
        if (this.pinDrag.dragging) {
            ev.preventDefault(); // allows the drop
            ev.dataTransfer.dropEffect = "move";
            this.pinDrag.over = app.xmlid;
        }
    },

    onPinnedDrop(ev, app) {
        ev.preventDefault();
        const name = this.pinDrag.dragging;
        this.onPinnedDragEnd();
        if (name) {
            movePin(this.pinOrm, name, app.xmlid);
        }
    },

    onPinnedDragEnd() {
        this.pinDrag.dragging = null;
        this.pinDrag.over = null;
    },

    onPinnedUnpin(ev, app) {
        ev.preventDefault();
        togglePin(this.pinOrm, app);
    },
});
