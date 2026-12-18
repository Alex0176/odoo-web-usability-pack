/* Copyright 2026 Biricon IT Services GmbH
 * License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl). */

import { useState } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { patch } from "@web/core/utils/patch";
import { useService } from "@web/core/utils/hooks";
import { AppMenuItem } from "@web_responsive/components/apps_menu_item/apps_menu_item.esm";
import { features } from "../features";
import { isPinned, pinnedState, togglePin } from "./pinned_apps";

patch(AppMenuItem.prototype, {
    setup() {
        super.setup(...arguments);
        this.pinned = useState(pinnedState);
        this.pinOrm = useService("orm");
    },

    get pinEnabled() {
        return features.pinnedApps && !!this.props.app.xmlid;
    },

    get isPinnedApp() {
        return isPinned(this.props.app);
    },

    get pinTitle() {
        return this.isPinnedApp ? _t("Remove from the top bar") : _t("Pin to the top bar");
    },

    onPinClick(ev) {
        ev.preventDefault();
        ev.stopPropagation();
        togglePin(this.pinOrm, this.props.app);
    },
});
