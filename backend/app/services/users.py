from fastapi import HTTPException, status

from app.repositories import FacultyRepository, PeriodRepository, UserRepository


def check_faculty(session, role, faculty_id):
    if role != "admin" and faculty_id is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Для этой роли нужен факультет")
    if faculty_id is not None and FacultyRepository.get_one(faculty_id, session) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Факультет не найден")


def check_single_dean(session, role, faculty_id, is_active, user_id=None):
    if role != "dean" or not is_active or faculty_id is None:
        return
    for dean in UserRepository.get_deans(faculty_id, session):
        if dean.id != user_id:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                f"На факультете уже есть декан: {dean.full_name}",
            )


def check_self_change(admin, user, changes):
    if user.id != admin.id:
        return
    if changes.get("role", "admin") != "admin":
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Нельзя снять с себя роль администратора")
    if changes.get("is_active") is False:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Нельзя отключить свой аккаунт")


def check_dean_move(session, user, role, faculty_id):
    if user.role != "dean":
        return
    if role == "dean" and faculty_id == user.faculty_id:
        return
    if PeriodRepository.has_upcoming(user.id, session):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "У декана есть предстоящие приёмы. Сначала отмените их, потом меняйте факультет или роль",
        )


def check_create(session, data):
    check_faculty(session, data.role, data.faculty_id)
    check_single_dean(session, data.role, data.faculty_id, True)


def check_update(session, admin, user, changes):
    role = changes.get("role", user.role)
    faculty_id = changes.get("faculty_id", user.faculty_id)
    is_active = changes.get("is_active", user.is_active)
    check_self_change(admin, user, changes)
    check_faculty(session, role, faculty_id)
    check_single_dean(session, role, faculty_id, is_active, user.id)
    check_dean_move(session, user, role, faculty_id)
