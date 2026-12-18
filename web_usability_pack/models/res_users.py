# Copyright 2026 Biricon IT Services GmbH
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl).

from odoo import fields, models


class ResUsers(models.Model):
    _inherit = "res.users"

    web_pinned_apps = fields.Char(
        string="Pinned Apps",
        copy=False,
        help="Technical names (XML ids) of the apps this user pinned to the top bar, "
        "separated by commas, in the order of pinning.",
    )

    @property
    def SELF_READABLE_FIELDS(self):
        return super().SELF_READABLE_FIELDS + ["web_pinned_apps"]

    @property
    def SELF_WRITEABLE_FIELDS(self):
        return super().SELF_WRITEABLE_FIELDS + ["web_pinned_apps"]

    def _web_pinned_app_names(self):
        """XML ids of the apps pinned to the top bar, in the order of pinning."""
        self.ensure_one()
        return [n.strip() for n in (self.web_pinned_apps or "").split(",") if n.strip()]
