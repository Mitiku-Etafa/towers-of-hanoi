from pydantic import BaseModel, EmailStr, field_validator


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

    @field_validator("email")
    @classmethod
    def validate_gmail_email(cls, value: EmailStr) -> str:
        normalized = str(value).strip().lower()
        if not normalized.endswith("@gmail.com"):
            raise ValueError("Email must finish with @gmail.com")
        return normalized


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
