import unittest

from permissions import Dashboard, User, authorize


class PermissionTests(unittest.TestCase):
    def setUp(self):
        self.board = Dashboard("Smart Environment", "Customer A", "Lab7")

    def test_customer_viewer_can_only_view_own_dashboard(self):
        viewer = User("viewer", "Customer A", "customer_viewer")
        self.assertTrue(authorize(viewer, self.board, "view"))
        self.assertFalse(authorize(viewer, self.board, "edit"))
        self.assertFalse(authorize(viewer, self.board, "control"))

    def test_other_customer_cannot_access(self):
        other = User("other", "Customer B", "customer_viewer")
        self.assertFalse(authorize(other, self.board, "view"))

    def test_admin_can_manage(self):
        admin = User("admin", "Customer A", "tenant_admin")
        for action in ("view", "edit", "control"):
            self.assertTrue(authorize(admin, self.board, action))


if __name__ == "__main__":
    unittest.main()
