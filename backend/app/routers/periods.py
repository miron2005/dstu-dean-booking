from datetime import date
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query, status

from app.deps import SessionDep, require_role
from app.models import User
from app.repositories import PeriodRepository
from app.schemas.period import SPeriod, SPeriodAdd, SPeriodPatch, SSlot
from app.services import periods as service
from app.services import slots as slots_service

router = APIRouter(prefix="/periods", tags=["periods"])


@router.get("", response_model=list[SPeriod])
def get_periods(
    user: Annotated[User, Depends(require_role("student", "secretary", "dean"))],
    session: SessionDep,
    day: Annotated[date | None, Query(alias="date")] = None,
    only_available: bool = False,
    scope: Literal["upcoming", "past", "all"] = "upcoming",
):
    if user.role == "dean":
        periods = PeriodRepository.get_all(None, session, day, user.id, scope)
    else:
        periods = PeriodRepository.get_all(user.faculty_id, session, day, None, scope)
    result = [service.to_out(session, period) for period in periods]
    if only_available:
        result = [p for p in result if p.status == "open" and p.free_places > 0]
    return result


@router.get("/{period_id}/slots", response_model=list[SSlot])
def get_period_slots(
    period_id: int,
    user: Annotated[User, Depends(require_role("student", "secretary", "dean", "admin"))],
    session: SessionDep,
):
    return slots_service.period_slots(session, user, period_id)


@router.post("", response_model=SPeriod, status_code=status.HTTP_201_CREATED)
def create_period(
    data: SPeriodAdd,
    user: Annotated[User, Depends(require_role("secretary"))],
    session: SessionDep,
):
    return service.to_out(session, service.create_period(session, user, data))


@router.patch("/{period_id}", response_model=SPeriod)
def update_period(
    period_id: int,
    data: SPeriodPatch,
    user: Annotated[User, Depends(require_role("secretary"))],
    session: SessionDep,
):
    return service.to_out(session, service.update_period(session, user, period_id, data))


@router.post("/{period_id}/cancel", response_model=SPeriod)
def cancel_period(
    period_id: int,
    user: Annotated[User, Depends(require_role("secretary", "dean"))],
    session: SessionDep,
):
    return service.to_out(session, service.cancel_period(session, user, period_id))
