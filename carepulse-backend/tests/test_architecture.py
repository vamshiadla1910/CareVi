"""Keeps the project tidy: small files, no empty placeholders, and clear borders between modules."""
import ast
from pathlib import Path

import pytest

BASE = Path(__file__).resolve().parent.parent
MAX_LINES = 500
FILES = [p for folder in ("apps", "config", "scripts", "tests") for p in (BASE / folder).rglob("*.py")]
MODULE_FILES = [p for p in FILES if p.is_relative_to(BASE / "apps") and not {"tests", "migrations"} & set(p.parts)]
PRIVATE = {"views", "urls", "throttles", "admin", "filters"}  # only the module itself may import these


def _name(path):
    return path.relative_to(BASE).as_posix()


@pytest.mark.parametrize("path", FILES, ids=_name)
def test_file_is_at_most_500_lines(path):
    assert len(path.read_text(encoding="utf-8").splitlines()) <= MAX_LINES


@pytest.mark.parametrize("path", [p for p in MODULE_FILES if p.name != "__init__.py"], ids=_name)
def test_no_placeholder_files(path):
    body = ast.parse(path.read_text(encoding="utf-8")).body
    code = [n for n in body if not isinstance(n, (ast.Import, ast.ImportFrom))
            and not (isinstance(n, ast.Expr) and isinstance(n.value, ast.Constant))]
    assert code, "This file has only comments or imports. Add it when there is code to put in it."


@pytest.mark.parametrize("path", MODULE_FILES, ids=_name)
def test_modules_do_not_import_each_others_private_files(path):
    module = path.relative_to(BASE / "apps").parts[0]
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
        parts = (getattr(node, "module", None) or "").split(".")
        if isinstance(node, ast.ImportFrom) and len(parts) > 2 and parts[0] == "apps":
            assert parts[1] in (module, "common") or parts[2] not in PRIVATE, f"imports {node.module}"
