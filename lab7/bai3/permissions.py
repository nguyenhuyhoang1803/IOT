"""Small executable model of Lab 7, homework 3 dashboard permissions."""

from dataclasses import dataclass


@dataclass(frozen=True)
class User:
    name: str
    customer: str
    role: str  # tenant_admin or customer_viewer


@dataclass(frozen=True)
class Dashboard:
    name: str
    customer: str
    group: str


def authorize(user: User, dashboard: Dashboard, action: str) -> bool:
    if action not in {"view", "edit", "control"}:
        return False
    if user.role == "tenant_admin":
        return True
    return (
        user.role == "customer_viewer"
        and user.customer == dashboard.customer
        and action == "view"
    )


def main() -> None:
    board = Dashboard("Smart Environment", "Customer A", "Lab7")
    viewer = User("student_viewer", "Customer A", "customer_viewer")
    admin = User("owner", "Customer A", "tenant_admin")
    for user in (viewer, admin):
        for action in ("view", "edit", "control"):
            print(f"{user.name}: {action} = {authorize(user, board, action)}")


if __name__ == "__main__":
    main()
