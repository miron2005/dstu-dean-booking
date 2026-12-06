from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Faculty


class FacultyRepository:
    @classmethod
    def get_all(cls, session: Session, only_active: bool = True):
        query = select(Faculty).order_by(Faculty.name)
        if only_active:
            query = query.where(Faculty.is_active)
        return session.scalars(query).all()

    @classmethod
    def get_one(cls, faculty_id: int, session: Session):
        return session.get(Faculty, faculty_id)

    @classmethod
    def name_exists(cls, name: str, session: Session, exclude_id: int | None = None):
        query = select(Faculty.id).where(func.lower(Faculty.name) == name.lower())
        if exclude_id is not None:
            query = query.where(Faculty.id != exclude_id)
        return session.scalar(query) is not None

    @classmethod
    def add_one(cls, name: str, session: Session):
        faculty = Faculty(name=name)
        session.add(faculty)
        session.commit()
        session.refresh(faculty)
        return faculty

    @classmethod
    def update_one(cls, faculty: Faculty, changes: dict, session: Session):
        for field, value in changes.items():
            setattr(faculty, field, value)
        session.commit()
        session.refresh(faculty)
        return faculty
