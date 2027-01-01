
import numpy as np
import pytest
import torch
from PIL import Image

from up2d_ra.data.datasets import (
    SourceSegDataset,
    TargetAdaptDataset,
)
from up2d_ra.data.manifests import load_manifests


def test_protocol_a_dataset_counts():
    groups = load_manifests("A", check_files=False)

    assert len(groups["source_train"]) == 320
    assert len(groups["target_adapt"]) == 140


def test_protocol_b_dataset_counts():
    groups = load_manifests("B", check_files=False)

    assert len(groups["source_train"]) == 400
    assert len(groups["target_adapt"]) == 149


def test_source_dataset_returns_correct_shapes(tmp_path):
    image_path = tmp_path / "image.png"
    mask_path = tmp_path / "mask.png"

    image = np.zeros((8, 8, 3), dtype=np.uint8)
    mask = np.full((8, 8, 3), 255, dtype=np.uint8)

    mask[2:6, 2:6] = 128
    mask[3:5, 3:5] = 0

    Image.fromarray(image).save(image_path)
    Image.fromarray(mask).save(mask_path)

    from up2d_ra.data.manifests import ManifestSample

    sample = ManifestSample(
        dataset="REFUGE",
        split="training",
        image_id="test001",
        role="source_train",
        image_path=image_path,
        mask_path=mask_path,
        has_gt=True,
    )

    dataset = SourceSegDataset([sample])

    image_tensor, mask_tensor, image_id = dataset[0]

    assert image_tensor.shape == (3, 8, 8)
    assert mask_tensor.shape == (2, 8, 8)
    assert image_id == "test001"

    assert torch.all(mask_tensor[0] <= mask_tensor[1])


def test_source_dataset_rejects_missing_mask():
    from up2d_ra.data.manifests import ManifestSample
    from pathlib import Path

    sample = ManifestSample(
        dataset="REFUGE",
        split="training",
        image_id="test002",
        role="source_train",
        image_path=Path("fake_image.png"),
        mask_path=None,
        has_gt=False,
    )

    with pytest.raises(ValueError):
        SourceSegDataset([sample])


def test_target_adapt_never_reads_mask(tmp_path):
    image_path = tmp_path / "target.png"

    image = np.zeros((8, 8, 3), dtype=np.uint8)
    Image.fromarray(image).save(image_path)

    # This path deliberately does not exist.
    fake_mask_path = tmp_path / "mask_does_not_exist.png"

    dataset = TargetAdaptDataset(
        image_paths=[image_path],
        image_ids=["target001"],
    )

    image_tensor, image_id = dataset[0]

    assert image_tensor.shape == (3, 8, 8)
    assert image_id == "target001"
    assert not fake_mask_path.exists()


def test_target_adapt_requires_matching_lengths():
    with pytest.raises(ValueError):
        TargetAdaptDataset(
            image_paths=["image1.png", "image2.png"],
            image_ids=["id1"],
        )


def test_target_adapt_rejects_empty():
    with pytest.raises(ValueError):
        TargetAdaptDataset(image_paths=[], image_ids=[])
