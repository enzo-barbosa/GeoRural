"""Schemas de autenticação."""

from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
)


class RegisterRequest(BaseModel):
    """Dados para criar uma conta."""

    email: EmailStr
    name: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def _normalize_name(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Informe um nome.")
        return stripped


class LoginRequest(BaseModel):
    """Credenciais de login."""

    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserRead(BaseModel):
    """Usuário exposto pela API (sem senha)."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    name: str
    is_active: bool
    created_at: datetime


class UpdateProfileRequest(BaseModel):
    """Campos editáveis do perfil.

    A troca de senha exige a senha atual; nome e email são opcionais.
    """

    name: str | None = Field(default=None, min_length=1, max_length=120)
    email: EmailStr | None = None
    current_password: str | None = Field(default=None, max_length=128)
    new_password: str | None = Field(default=None, min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def _normalize_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        if not stripped:
            raise ValueError("Informe um nome.")
        return stripped


class DeleteAccountRequest(BaseModel):
    """Confirmação por senha para excluir a conta."""

    password: str = Field(min_length=1, max_length=128)


class LogoutResponse(BaseModel):
    """Resposta do logout."""

    status: Literal["ok"] = "ok"
