
from up2d_ra.data.manifests import load_manifests


def test_protocol_a_counts():
    groups = load_manifests("A", check_files=False)

    assert len(groups["source_train"]) == 320
    assert len(groups["source_heldout"]) == 80
    assert len(groups["open_domain"]) == 80
    assert len(groups["target_adapt"]) == 140
    assert len(groups["target_test"]) == 111


def test_protocol_b_counts():
    groups = load_manifests("B", check_files=False)

    assert len(groups["source_train"]) == 400
    assert len(groups["source_val"]) == 400
    assert len(groups["source_test"]) == 400
    assert len(groups["target_adapt"]) == 149
    assert len(groups["target_test"]) == 111
    assert len(groups["optional_od_adapt"]) == 54
    assert len(groups["optional_od_test"]) == 27


def test_protocol_a_target_masks_hidden():
    groups = load_manifests("A", check_files=False)

    assert all(
        sample.mask_path is None
        for sample in groups["target_adapt"]
    )

    assert all(
        sample.mask_path is None
        for sample in groups["target_test"]
    )


def test_protocol_b_target_masks_hidden():
    groups = load_manifests("B", check_files=False)

    assert all(
        sample.mask_path is None
        for sample in groups["target_adapt"]
    )

    assert all(
        sample.mask_path is None
        for sample in groups["target_test"]
    )

    assert all(
        sample.mask_path is None
        for sample in groups["optional_od_adapt"]
    )


def test_invalid_protocol_rejected():
    import pytest

    with pytest.raises(ValueError):
        load_manifests("C", check_files=False)


def test_missing_data_root_rejected(monkeypatch):
    import pytest

    monkeypatch.delenv("DATA_ROOT", raising=False)
    with pytest.raises(ValueError, match="DATA_ROOT"):
        load_manifests("A", data_root="", check_files=True)
