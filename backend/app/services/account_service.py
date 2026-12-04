"""Exclusão de conta e de todos os dados associados."""

from __future__ import annotations

import logging

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from backend.app.db.models import Analysis, Area, User
from backend.app.services.output_files import delete_output_directory

logger = logging.getLogger(__name__)


def delete_user_account(db: Session, user: User) -> None:
    """Remove análises, arquivos, áreas e o usuário.

    Os arquivos são removidos antes das linhas do banco. Falhas de filesystem
    são registradas no log, mas não impedem a exclusão da conta.
    """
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
