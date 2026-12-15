from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import get_current_user
from app.models.followup import FollowUp
from app.models.invoice import Invoice
from app.models.promise import PromiseToPay
from app.models.user import User
from app.schemas.dashboard import DashboardOut

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardOut)
def summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    invoices = db.query(Invoice).filter(Invoice.user_id == user.id).all()
    total_outstanding = sum(i.amount for i in invoices if i.status in ("sent", "overdue"))
    total_overdue = sum(i.amount for i in invoices if i.status == "overdue")
    total_paid = sum(i.amount for i in invoices if i.status == "paid")
    overdue_count = sum(1 for i in invoices if i.status == "overdue")
    promise_pending = db.query(PromiseToPay).filter(PromiseToPay.user_id == user.id, PromiseToPay.status == "pending").count()
    followup_drafts = db.query(FollowUp).filter(FollowUp.user_id == user.id, FollowUp.status == "draft").count()
    return DashboardOut(
        total_outstanding=round(total_outstanding, 2),
        total_overdue=round(total_overdue, 2),
        total_paid=round(total_paid, 2),
        invoice_count=len(invoices),
        overdue_count=overdue_count,
        promise_pending_count=promise_pending,
        followup_draft_count=followup_drafts,
    )
