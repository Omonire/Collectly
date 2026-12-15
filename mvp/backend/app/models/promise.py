from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship

from app.db import Base


class PromiseToPay(Base):
    __tablename__ = "promises_to_pay"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    invoice_id = Column(Integer, ForeignKey("invoices.id"), nullable=False, index=True)
    promised_date = Column(Date, nullable=False)
    amount = Column(Float, nullable=True)
    status = Column(String, default="pending", index=True)  # pending, kept, broken
    notes = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    invoice = relationship("Invoice", back_populates="promises")
