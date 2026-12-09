"""Payment gateway interface."""

from abc import ABC, abstractmethod


class PaymentGateway(ABC):
    @abstractmethod
    def create_order(self, amount_paise: int, receipt: str) -> dict: ...

    @abstractmethod
    def verify_webhook(self, body: bytes, signature: str) -> bool: ...

    @abstractmethod
    def refund(self, payment_id: str, amount_paise: int) -> dict: ...
