from typing import Annotated

from pydantic import BaseModel, StringConstraints

FacultyName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class SFacultyBase(BaseModel):
    name: FacultyName


class SFacultyAdd(SFacultyBase):
    pass


class SFacultyPatch(BaseModel):
    name: FacultyName | None = None
    is_active: bool | None = None


class SFaculty(SFacultyBase):
    id: int
    is_active: bool

    model_config = {"from_attributes": True}
