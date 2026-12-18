# Copyright 2026 Biricon IT Services GmbH
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl).

from odoo.tests import TransactionCase, new_test_user, tagged


@tagged("post_install", "-at_install")
class TestPinnedApps(TransactionCase):
    def test_user_saves_own_pins_and_session_shows_them(self):
        user = new_test_user(self.env, login="pin_user", groups="base.group_user")
        user.with_user(user).write({"web_pinned_apps": "mail.menu_root_discuss,base.menu_administration"})
        self.assertEqual(
            user.with_user(user)._web_pinned_app_names(),
            ["mail.menu_root_discuss", "base.menu_administration"],
        )
        features = self.env["res.config.settings"]._web_usability_features()
        self.assertTrue(features["pinned_apps"])  # the feature itself is on by default

    def test_pins_are_private(self):
        one = new_test_user(self.env, login="pin_one", groups="base.group_user")
        two = new_test_user(self.env, login="pin_two", groups="base.group_user")
        one.with_user(one).write({"web_pinned_apps": "mail.menu_root_discuss"})
        self.assertFalse(two.web_pinned_apps)
        self.assertEqual(two._web_pinned_app_names(), [])
