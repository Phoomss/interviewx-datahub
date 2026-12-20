"""Automated pytest suite verifying strict InterviewX DataHub Authentic Data Policy invariants."""

from __future__ import annotations

import json
import hashlib
import os
from collections import Counter
from pathlib import Path
import pytest
from pydantic import ValidationError

from schema import (
    AuthenticityType,
    DataTrack,
    NormalizedAuthenticRecord,
    SourceInventoryEntry,
    VerificationStatus,
)

ROOT = Path(__file__).resolve().parents[1]


def _base_meta() -> dict:
    return {
        "source_id": "SRC-TEST-01",
        "source_name": "Test Official Source",
        "source_url": "https://example.gov/data",
        "original_file_name": "sample.csv",
        "publication_or_update_date": "2026-01",
        "collection_date": "2026-12-06",
        "license": "CC BY 4.0",
        "language": "en",
        "data_collection_method": "Direct official download",
        "authenticity_type": AuthenticityType.A_OFFICIAL_OCCUPATIONAL,
        "human_generated_or_official": "Official government dataset",
        "verification_status": VerificationStatus.VERIFIED_APPROVED,
        "attribution_requirement": "Cite source",
        "modification_requirement": "Mark changes",
        "domain_scope": "occupational_standards",
        "interviewx_categories": ["job_role_taxonomy"],
        "download_method": "direct_http",
    }


def test_class_e_cannot_be_approved_or_commercial() -> None:
    data = _base_meta()
    data["authenticity_type"] = AuthenticityType.E_UNVERIFIED_OR_UNKNOWN
    data["track"] = DataTrack.TRACK_A_COMMERCIAL
    data["commercial_allowed"] = True
    with pytest.raises(ValidationError):
        SourceInventoryEntry.model_validate(data)


def test_track_b_cannot_be_commercial_allowed() -> None:
    data = _base_meta()
    data["authenticity_type"] = AuthenticityType.B_REAL_HUMAN_PARTICIPANT
    data["track"] = DataTrack.TRACK_B_RESEARCH_ONLY
    data["verification_status"] = VerificationStatus.VERIFIED_RESEARCH_ONLY_GATED
    data["commercial_allowed"] = True
    with pytest.raises(ValidationError):
        SourceInventoryEntry.model_validate(data)


def test_pending_review_cannot_be_commercial_allowed() -> None:
    data = _base_meta()
    data["track"] = DataTrack.PENDING_REVIEW
    data["verification_status"] = VerificationStatus.PENDING_LICENSE_REVIEW
    data["commercial_allowed"] = True
    with pytest.raises(ValidationError):
        SourceInventoryEntry.model_validate(data)


def test_auxiliary_anthropic_cannot_enter_track_a_record() -> None:
    with pytest.raises(ValidationError):
        NormalizedAuthenticRecord(
            source_id="SRC-B-ANTHROPIC-AUX",
            source_name="AnthropicInterviewer",
            source_url="https://huggingface.co/datasets/Anthropic/AnthropicInterviewer",
            original_file_name="workforce_transcripts.csv",
            publication_or_update_date="2025",
            collection_date="2026-12-06",
            license="CC-BY",
            language="en",
            data_collection_method="HF CSV",
            authenticity_type=AuthenticityType.B_REAL_HUMAN_PARTICIPANT,
            human_generated_or_official="Real human participants",
            verification_status=VerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY,
            record_id="AUX-TEST-1",
            record_type="auxiliary_workplace_interview_transcript",
            track=DataTrack.TRACK_A_COMMERCIAL,
            commercial_allowed=True,
            domain_scope="workplace_ai_adoption",
            original_language="en",
            original_text="Sample transcript text",
            original_record_ref="row=1",
            raw_file_relative_path="raw/track_b_research_only/auxiliary_anthropic_interviewer/workforce_transcripts.csv",
            raw_file_sha256="a" * 64,
        )


def validate_manifest_contract(val, summary, manifests, corpus_root=None):
    """Optional means undeclared corpus may be absent; declared data must agree."""
    assert val['overall_pass'] is True
    assert val['checksum_failures'] == []
    owners = {}
    provenance = {}
    raw_hashes = {}
    for track, manifest in manifests.items():
        assert manifest['track'] == track.upper()
        assert manifest['source_count'] == len(manifest['sources'])
        assert manifest['commercial_export_eligible'] == (track == 'track_a_commercial')
        for entry in manifest['sources']:
            SourceInventoryEntry.model_validate(entry)
            assert entry['track'] == track.upper()
            assert entry['commercial_allowed'] == (track == 'track_a_commercial')
            assert entry['source_id'] not in owners
            owners[entry['source_id']] = track
            provenance[entry['source_id']] = entry
    for track in manifests:
        result = val[track]
        assert result['separation_violations'] == []
        for key in ('schema_errors', 'checksum_link_errors', 'duplicate_record_ids', 'empty_original_text'):
            assert result.get(key, 0) == 0
        expected_files = Counter()
        expected_sources = {}
        for source, files in summary[track].items():
            assert owners.get(source) == track
            assert all(isinstance(n, int) and not isinstance(n, bool) and n > 0 for n in files.values())
            expected_files.update(files)
            if files:
                expected_sources[source] = sum(files.values())
        assert result['files'] == dict(expected_files)
        assert result['by_source'] == expected_sources
        assert result['total_records'] == sum(expected_files.values())
        for key in ('by_language', 'by_record_type', 'by_authenticity_type'):
            assert sum(result[key].values()) == result['total_records']
        if corpus_root is not None:
            directory = Path(corpus_root) / 'processed' / track
            actual_files = {p.name for p in directory.glob('*.jsonl') if p.stat().st_size}
            assert actual_files == set(expected_files), 'Corpus availability disagrees with manifests'
            observed = Counter()
            for name, count in expected_files.items():
                path = directory / name
                records = [NormalizedAuthenticRecord.model_validate_json(line)
                           for line in path.read_text(encoding='utf-8').splitlines() if line.strip()]
                assert len(records) == count
                for record in records:
                    assert record.track.value == track.upper()
                    assert owners[record.source_id] == track
                    source = provenance[record.source_id]
                    assert record.license == source['license']
                    assert record.source_url == source['source_url']
                    assert record.raw_file_relative_path.startswith('raw/' + track + '/')
                    raw = (Path(corpus_root) / record.raw_file_relative_path).resolve()
                    assert raw.is_relative_to(Path(corpus_root).resolve())
                    assert raw.is_file(), 'Required provenance corpus is missing'
                    if raw not in raw_hashes:
                        raw_hashes[raw] = hashlib.sha256(raw.read_bytes()).hexdigest()
                    assert raw_hashes[raw] == record.raw_file_sha256
                    observed[record.source_id] += 1
            assert dict(observed) == expected_sources


def test_committed_manifests_and_validation_passed() -> None:
    val = json.loads((ROOT / "manifests" / "validation_results.json").read_text(encoding="utf-8"))
    summary = json.loads((ROOT / 'manifests/normalization_summary.json').read_text(encoding='utf-8'))
    manifests = {track: json.loads((ROOT / f'manifests/{track}_manifest.json').read_text(encoding='utf-8'))
                 for track in ('track_a_commercial', 'track_b_research_only')}
    corpus = os.environ.get('INTERVIEWX_AUTHENTIC_ROOT')
    validate_manifest_contract(val, summary, manifests, corpus)
    # A positive Track B declaration always requires locally available corpus.
    if val['track_b_research_only']['total_records']:
        validate_manifest_contract(val, summary, manifests, corpus or ROOT)
    assert val["track_a_commercial"]["total_records"] > 40000
    assert val["track_a_commercial"]["separation_violations"] == []
    assert val["track_b_research_only"]["separation_violations"] == []
    assert "SRC-B-ANTHROPIC-AUX" not in val["track_a_commercial"]["by_source"]
    assert val["track_a_commercial"]["by_language"]["th"] > 3000


@pytest.mark.parametrize('mutation', ['count', 'source', 'files', 'language', 'checksum', 'separation', 'license', 'missing'])
def test_manifest_contract_rejects_inconsistent_or_missing_corpus(mutation, tmp_path):
    val = json.loads((ROOT / 'manifests/validation_results.json').read_text(encoding='utf-8'))
    summary = json.loads((ROOT / 'manifests/normalization_summary.json').read_text(encoding='utf-8'))
    manifests = {t: json.loads((ROOT / f'manifests/{t}_manifest.json').read_text(encoding='utf-8'))
                 for t in ('track_a_commercial', 'track_b_research_only')}
    b = val['track_b_research_only']
    if mutation == 'count': b['total_records'] = 1
    elif mutation == 'source': b['by_source'] = {'SRC-A-ONET-31': 1}
    elif mutation == 'files': b['files'] = {'missing.jsonl': 1}
    elif mutation == 'language': b['by_language'] = {'en': 1}
    elif mutation == 'checksum': val['checksum_failures'] = ['missing']
    elif mutation == 'separation': b['separation_violations'] = ['commercial']
    elif mutation == 'license': manifests['track_b_research_only']['sources'][0]['commercial_allowed'] = True
    with pytest.raises((AssertionError, ValidationError)):
        validate_manifest_contract(val, summary, manifests, tmp_path if mutation == 'missing' else None)


@pytest.mark.parametrize('failure', [None, 'missing-normalized', 'missing-raw', 'corrupt-raw', 'wrong-license', 'wrong-track', 'count'])
def test_present_track_b_requires_consistent_available_provenance(tmp_path, failure):
    # Tiny isolated fixtures exercise the contract; they are never real corpora.
    manifests = {}
    summary = {}
    val = {'overall_pass': True, 'checksum_failures': []}
    for track in ('track_a_commercial', 'track_b_research_only'):
        commercial = track == 'track_a_commercial'
        meta = {**_base_meta(), 'source_id': 'SRC-TEST-A' if commercial else 'SRC-B-ANTHROPIC-AUX',
                'track': track.upper(), 'commercial_allowed': commercial}
        if not commercial:
            meta.update(authenticity_type=AuthenticityType.B_REAL_HUMAN_PARTICIPANT,
                        verification_status=VerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY)
        manifests[track] = {'track': track.upper(), 'source_count': 1, 'sources': [meta], 'commercial_export_eligible': commercial}
        raw_rel = f'raw/{track}/fixture.txt'
        raw = tmp_path / raw_rel
        raw.parent.mkdir(parents=True)
        raw.write_bytes(b'isolated provenance fixture')
        record = {**meta, 'record_id': 'FIXTURE-A' if commercial else 'FIXTURE-B',
                  'record_type': 'occupation' if commercial else 'auxiliary_workplace_interview_transcript',
                  'original_language': 'en', 'original_text': 'Isolated original fixture', 'original_record_ref': 'row=1',
                  'raw_file_relative_path': raw_rel, 'raw_file_sha256': hashlib.sha256(raw.read_bytes()).hexdigest()}
        processed = tmp_path / 'processed' / track / 'fixture.jsonl'
        processed.parent.mkdir(parents=True)
        processed.write_text(NormalizedAuthenticRecord.model_validate(record).model_dump_json() + '\n', encoding='utf-8')
        summary[track] = {meta['source_id']: {'fixture.jsonl': 1}}
        val[track] = {'total_records': 1, 'files': {'fixture.jsonl': 1}, 'by_source': {meta['source_id']: 1},
                      'by_language': {'en': 1}, 'by_record_type': {record['record_type']: 1},
                      'by_authenticity_type': {str(meta['authenticity_type'].value): 1}, 'separation_violations': []}
        if not commercial:
            if failure == 'missing-normalized': processed.unlink()
            elif failure == 'missing-raw': raw.unlink()
            elif failure == 'corrupt-raw': raw.write_bytes(b'corrupt fixture')
            elif failure == 'wrong-license': meta['license'] = 'Different license'
            elif failure == 'wrong-track': meta['track'] = 'TRACK_A_COMMERCIAL'
            elif failure == 'count': val[track]['total_records'] = 2
    if failure:
        with pytest.raises((AssertionError, ValidationError)):
            validate_manifest_contract(val, summary, manifests, tmp_path)
    else:
        validate_manifest_contract(val, summary, manifests, tmp_path)
