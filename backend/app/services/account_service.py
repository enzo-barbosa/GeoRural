"""Exclusão de conta e de todos os dados associados."""

from __future__ import annotations

import logging

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from backend.app.db.models import Analysis, Area, User
from backend.app.services.output_files import delete_output_directory

logger = logging.getLogger(__name__)

ACTIVE_STATUSES = ("queued", "running")


class ActiveAnalysesError(Exception):
    """A conta ainda tem análises sendo processadas ou na fila."""


def delete_user_account(db: Session, user: User) -> None:
    """Remove análises, arquivos, áreas e o usuário.

    A exclusão é bloqueada se houver análise ``queued``/``running`` para evitar
    que o worker tente atualizar registros apagados.
    """
    active_id = db.scalar(
        select(Analysis.id)
        .where(
            Analysis.user_id == user.id,
            Analysis.status.in_(ACTIVE_STATUSES),
        )
        .limit(1)
    )
    if active_id is not None:
        raise ActiveAnalysesError(
            "Existem análises na fila ou em processamento. "
            "Aguarde ou exclua essas análises antes de apagar a conta."
        )

    analyses = list(
        db.scalars(select(Analysis).where(Analysis.user_id == user.id)).all()
    )
    for analysis in analyses:
        try:
            delete_output_directory(analysis.id)
        except OSError:
            logger.exception(
                "Falha ao remover arquivos da análise %s", analysis.id
            )
        db.delete(analysis)

    db.execute(delete(Area).where(Area.user_id == user.id))
    db.delete(user)
    db.commit()
