"""Testes de autenticação (cadastro, login, sessão e proteção de rotas)."""

from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.config import get_settings
from backend.app.db.base import Base
from backend.app.db.models import Analysis, Area, User
from backend.app.db.repositories import create_analysis, create_area
from backend.app.db.session import get_db
from backend.app.dependencies.models import get_gee
from backend.app.main import create_app
from backend.app.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    session_factory = sessionmaker(bind=engine, expire_on_commit=False)
    with session_factory() as session:
        yield session
    Base.metadata.drop_all(engine)


@pytest.fixture()
def client(db):
    app = create_app()

    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_gee] = lambda: None
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def _register(client, email="user@example.com", password="senha1234"):
    return client.post(
        "/api/auth/register",
        json={"email": email, "name": "Usuário", "password": password},
    )


def test_register_logs_in_and_returns_user(client):
    response = _register(client)

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "user@example.com"
    assert body["name"] == "Usuário"
    assert "password" not in body
    assert client.cookies.get("georural_access")

    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["id"] == body["id"]


def test_duplicate_email_returns_conflict(client):
    assert _register(client).status_code == 201
    client.post("/api/auth/logout")

    response = _register(client)

    assert response.status_code == 409


def test_login_with_wrong_password(client):
    assert _register(client).status_code == 201
    client.post("/api/auth/logout")

    response = client.post(
        "/api/auth/login",
        json={"email": "user@example.com", "password": "errada123"},
    )

    assert response.status_code == 401


def test_logout_clears_session(client):
    assert _register(client).status_code == 201

    assert client.post("/api/auth/logout").status_code == 200
    assert client.get("/api/auth/me").status_code == 401


def test_invalid_token_is_rejected(client):
    client.cookies.set("georural_access", "token-invalido")

    assert client.get("/api/auth/me").status_code == 401


def test_inactive_user_cannot_login_or_use_session(client, db):
    response = _register(client)
    user = db.get(User, response.json()["id"])
    assert user is not None
    user.is_active = False
    db.commit()

    assert client.get("/api/auth/me").status_code == 401
    assert (
        client.post(
            "/api/auth/login",
            json={"email": "user@example.com", "password": "senha1234"},
        ).status_code
        == 401
    )


def test_classify_requires_authentication(client):
    response = client.get("/api/classify/models")

    assert response.status_code == 401


def test_security_helpers():
    hashed = hash_password("senha1234")

    assert hashed != "senha1234"
    assert verify_password("senha1234", hashed) is True
    assert verify_password("outra", hashed) is False
    assert verify_password("senha1234", None) is False

    token = create_access_token(42)
    assert decode_access_token(token) == 42
    assert decode_access_token("invalido") is None


# ----------------------------- perfil ---------------------------------------


def test_update_profile_name_and_email(client):
    response = _register(client)
    assert response.status_code == 201

    updated = client.patch(
        "/api/auth/me",
        json={"name": "  Novo Nome  ", "email": "novo@example.com"},
    )

    assert updated.status_code == 200
    assert updated.json()["name"] == "Novo Nome"
    assert updated.json()["email"] == "novo@example.com"

    client.post("/api/auth/logout")
    login = client.post(
        "/api/auth/login",
        json={"email": "novo@example.com", "password": "senha1234"},
    )
    assert login.status_code == 200


def test_update_profile_rejects_duplicate_email(client):
    assert _register(client).status_code == 201
    client.post("/api/auth/logout")
    assert _register(client, email="outro@example.com").status_code == 201

    response = client.patch(
        "/api/auth/me", json={"email": "user@example.com"}
    )

    assert response.status_code == 409


def test_update_profile_requires_at_least_one_field(client):
    assert _register(client).status_code == 201

    response = client.patch("/api/auth/me", json={})

    assert response.status_code == 400


def test_update_profile_rejects_blank_name(client):
    assert _register(client).status_code == 201

    response = client.patch("/api/auth/me", json={"name": "   "})

    assert response.status_code == 422


def test_register_rejects_blank_name(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "branco@example.com",
            "name": "   ",
            "password": "senha1234",
        },
    )

    assert response.status_code == 422


def test_change_password_requires_current_password(client):
    assert _register(client).status_code == 201

    missing = client.patch(
        "/api/auth/me", json={"new_password": "nova-senha"}
    )
    wrong = client.patch(
        "/api/auth/me",
        json={
            "current_password": "senha-errada",
            "new_password": "nova-senha",
        },
    )

    assert missing.status_code == 400
    assert wrong.status_code == 400


def test_change_password_and_login_with_new_password(client):
    assert _register(client).status_code == 201

    changed = client.patch(
        "/api/auth/me",
        json={
            "current_password": "senha1234",
            "new_password": "nova-senha",
        },
    )
    assert changed.status_code == 200

    client.post("/api/auth/logout")
    old_login = client.post(
        "/api/auth/login",
        json={"email": "user@example.com", "password": "senha1234"},
    )
    new_login = client.post(
        "/api/auth/login",
        json={"email": "user@example.com", "password": "nova-senha"},
    )

    assert old_login.status_code == 401
    assert new_login.status_code == 200


# -------------------------- exclusão de conta -------------------------------


def test_delete_account_requires_correct_password(client):
    response = _register(client)
    user_id = response.json()["id"]

    deleted = client.request(
        "DELETE",
        "/api/auth/me",
        json={"password": "senha-errada"},
    )

    assert deleted.status_code == 401
    assert client.get("/api/auth/me").status_code == 200
    assert client.get("/api/auth/me").json()["id"] == user_id


@pytest.mark.parametrize("status", ["queued", "running"])
def test_delete_account_blocked_by_active_analysis(client, db, status):
    response = _register(client)
    user_id = response.json()["id"]
    db.add(
        Analysis(
            id=f"job-{status}",
            user_id=user_id,
            satellite="sentinel2",
            classifier="auto",
            status=status,
            progress=50,
        )
    )
    db.commit()

    deleted = client.request(
        "DELETE",
        "/api/auth/me",
        json={"password": "senha1234"},
    )

    assert deleted.status_code == 409
    assert db.get(User, user_id) is not None
    assert db.get(Analysis, f"job-{status}") is not None


def test_delete_account_removes_user_data_and_outputs(
    client, db, tmp_path, monkeypatch
):
    settings = get_settings()
    monkeypatch.setattr(settings, "OUTPUTS_DIR", str(tmp_path))

    response = _register(client)
    user_id = response.json()["id"]

    area = create_area(
        db,
        name="Área da conta",
        geojson={
            "type": "Polygon",
            "coordinates": [
                [
                    [-50.0, -20.0],
                    [-49.9, -20.0],
                    [-49.9, -19.9],
                    [-50.0, -19.9],
                    [-50.0, -20.0],
                ]
            ],
        },
        user_id=user_id,
        area_ha=1.0,
    )
    analysis = create_analysis(
        db,
        job_id="job-account-delete",
        satellite="sentinel2",
        classifier="auto",
        user_id=user_id,
        area_id=area.id,
        status="completed",
        progress=100,
    )
    output_dir = Path(tmp_path) / analysis.id
    output_dir.mkdir()
    (output_dir / "classification.png").write_bytes(b"png")

    deleted = client.request(
        "DELETE",
        "/api/auth/me",
        json={"password": "senha1234"},
    )

    assert deleted.status_code == 204
    assert db.get(User, user_id) is None
    assert db.get(Analysis, analysis.id) is None
    assert db.get(Area, area.id) is None
    assert not output_dir.exists()
    assert client.get("/api/auth/me").status_code == 401
