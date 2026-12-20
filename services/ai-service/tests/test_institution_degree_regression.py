"""Deterministic coverage of degree adjustment regardless of random institution."""
import pytest
from src.services.data_banks import institution_banks as banks


@pytest.mark.parametrize("degree", [
    "Master of Science in Biotechnology", "Master of Engineering in Bioengineering",
    "Master of Business Administration", "Master of Arts in Communication", "Master of Public Health",
    "Bachelor of Science in Biology", "Doctor of Philosophy in Biology",
])
def test_phd_adjustment_includes_masters_defaults(monkeypatch, degree):
    institution = {"name": "Synthetic Test Institution", "country": "Synthetic fixture", "default_degrees": {"science": degree}}
    monkeypatch.setattr(banks.random, "choice", lambda _pool: institution)
    result = banks.get_institution_education("science", "PhD Candidate", "en")
    assert "Doctor of Philosophy" in result["degree"]
    assert "Master" not in result["degree"] and "Bachelor" not in result["degree"]


def test_existing_doctoral_title_is_preserved(monkeypatch):
    title = "Doctor of Philosophy in Biology"
    monkeypatch.setattr(banks.random, "choice", lambda _pool: {"name": "Synthetic Test Institution", "country": "Synthetic fixture", "default_degrees": {"science": title}})
    assert banks.get_institution_education("science", "PhD Candidate")["degree"] == title
