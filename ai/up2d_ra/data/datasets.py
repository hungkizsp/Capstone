
from pathlib import Path
from typing import Sequence

import numpy as np
import torch
from PIL import Image
from torch.utils.data import Dataset

from up2d_ra.data.manifests import ManifestSample


def _load_image(image_path: Path) -> torch.Tensor:
    """Load RGB image and return float tensor [C, H, W], range [0, 1]."""
    with Image.open(image_path) as image:
        image = image.convert("RGB")
        array = np.asarray(image, dtype=np.float32) / 255.0

    array = np.transpose(array, (2, 0, 1))
    return torch.from_numpy(np.ascontiguousarray(array))


def _load_mask(mask_path: Path) -> torch.Tensor:
    """
    Convert grayscale mask to two channels:
        channel 0: OC (0)
        channel 1: OD (0 and 128)
    """
    with Image.open(mask_path) as image:
        image = image.convert("RGB")
        mask = np.asarray(image)

    # All RGB channels must contain the same grayscale values.
    if not (
        np.array_equal(mask[:, :, 0], mask[:, :, 1])
        and np.array_equal(mask[:, :, 1], mask[:, :, 2])
    ):
        raise ValueError(f"Mask is not grayscale: {mask_path}")

    gray = mask[:, :, 0]

    allowed_values = {0, 128, 255}
    actual_values = set(np.unique(gray).tolist())

    if not actual_values.issubset(allowed_values):
        raise ValueError(
            f"Unexpected mask values {actual_values} in {mask_path}"
        )

    oc_mask = gray == 0
    od_mask = gray != 255

    # Required label relationship: OC must be inside OD.
    if np.any(oc_mask & ~od_mask):
        raise ValueError(f"OC is outside OD in {mask_path}")

    mask_2ch = np.stack(
        [oc_mask, od_mask],
        axis=0,
    ).astype(np.float32)

    return torch.from_numpy(np.ascontiguousarray(mask_2ch))


class SourceSegDataset(Dataset):
    """
    Source segmentation dataset.

    Returns:
        image_tensor: [3, H, W]
        mask_2ch:     [2, H, W], channels [OC, OD]
        image_id:     str
    """

    def __init__(self, samples: Sequence[ManifestSample]):
        self.samples = list(samples)

        if not self.samples:
            raise ValueError("SourceSegDataset cannot be empty")

        for sample in self.samples:
            if sample.mask_path is None:
                raise ValueError(
                    f"Source sample has no mask: {sample.image_id}"
                )

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, index: int):
        sample = self.samples[index]

        image = _load_image(sample.image_path)
        mask = _load_mask(sample.mask_path)

        if image.shape[1:] != mask.shape[1:]:
            raise ValueError(
                f"Image/mask size mismatch: {sample.image_id}"
            )

        return image, mask, sample.image_id


class TargetAdaptDataset(Dataset):
    """
    Target adaptation dataset.

    Deliberately accepts only image_paths and image_ids.
    It has no mask_path argument and never loads masks.

    Returns:
        image_tensor: [3, H, W]
        image_id:     str
    """

    def __init__(
        self,
        image_paths: Sequence[str | Path],
        image_ids: Sequence[str],
    ):
        if not image_paths:
            raise ValueError("TargetAdaptDataset cannot be empty")

        if len(image_paths) != len(image_ids):
            raise ValueError(
                "image_paths and image_ids must have equal lengths"
            )

        self.image_paths = [Path(path) for path in image_paths]
        self.image_ids = list(image_ids)

    def __len__(self) -> int:
        return len(self.image_paths)

    def __getitem__(self, index: int):
        image = _load_image(self.image_paths[index])
        return image, self.image_ids[index]
