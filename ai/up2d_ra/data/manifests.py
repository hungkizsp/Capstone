
import csv
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv


# Project root: D:/Capstone
PROJECT_ROOT = Path(__file__).resolve().parents[3]

load_dotenv(PROJECT_ROOT / ".env")


@dataclass
class ManifestSample:
    dataset: str
    split: str
    image_id: str
    role: str
    image_path: Path
    mask_path: Optional[Path]
    has_gt: bool


PROTOCOL_ROLES = {
    "A": {
        "source_train": ["GROUP_RECON_source_320"],
        "source_heldout": ["GROUP_RECON_source_80_heldout"],
        "open_domain": ["GROUP_RECON_open_domain_80"],
        "target_adapt": [
            "target_adapt_50_unlabeled",
            "GROUP_RECON_target_adapt_90_unlabeled",
        ],
        "target_test": [
            "target_test_51_heldout",
            "target_test_60_heldout",
        ],
    },
    "B": {
        "source_train": ["source_train"],
        "source_val": ["source_val"],
        "source_test": ["source_test"],
        "target_adapt": ["target_adapt_unlabeled"],
        "target_test": ["target_test_heldout"],
        "optional_od_adapt": ["optional_od_only_adapt"],
        "optional_od_test": ["optional_od_only_test"],
    },
}


def _read_csv(path: Path) -> list[dict]:
    if not path.exists():
        raise FileNotFoundError(f"Manifest not found: {path}")

    with path.open("r", encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def _resolve_data_path(relative_path: str, data_root: Path) -> Path:
    """
    Supports both:
    DATA_ROOT = D:/UP2D-Data
    and
    DATA_ROOT = D:/UP2D-Data/Datasets

    Manifest paths may start with Datasets/.
    """
    normalized = relative_path.replace("\\", "/")
    parts = Path(normalized).parts

    if not parts:
        raise ValueError("Empty dataset path")

    if parts[0].lower() == "datasets":
        if data_root.name.lower() == "datasets":
            parts = parts[1:]

    resolved = (data_root.joinpath(*parts)).resolve()

    try:
        resolved.relative_to(data_root.resolve())
    except ValueError:
        raise ValueError(f"Path escapes DATA_ROOT: {relative_path}")

    return resolved


def load_manifests(
    protocol: str = "B",
    data_root: Optional[str] = None,
    check_files: bool = True,
) -> dict[str, list[ManifestSample]]:
    """
    Load dataset_manifest.csv and split_id_manifest.csv.

    Target adaptation:
        Only image paths are exposed.
        Target masks are never resolved or accessed.

    Target test:
        Image paths are exposed, but masks are withheld.
    """

    protocol = protocol.upper()

    if protocol not in PROTOCOL_ROLES:
        raise ValueError("Protocol must be A or B")

    raw_root = (data_root if data_root is not None else os.getenv("DATA_ROOT", "")).strip()

    if not raw_root:
        if check_files:
            raise ValueError("DATA_ROOT is not configured in .env")
        root = PROJECT_ROOT
    else:
        root = Path(raw_root).expanduser().resolve()

    manifest_dir = PROJECT_ROOT / "manifests"

    dataset_rows = _read_csv(
        manifest_dir / "dataset_manifest.csv"
    )

    split_rows = _read_csv(
        manifest_dir / "split_id_manifest.csv"
    )

    # Index split roles by unique image identity.
    split_index = {}

    for row in split_rows:
        key = (
            row["dataset"],
            row["split"],
            row["image_id"],
        )

        if key in split_index:
            raise ValueError(f"Duplicate split record: {key}")

        split_index[key] = row

    groups = {
        group_name: []
        for group_name in PROTOCOL_ROLES[protocol]
    }

    seen = set()

    for row in dataset_rows:
        key = (
            row["dataset"],
            row["split"],
            row["image_id"],
        )

        if key in seen:
            raise ValueError(f"Duplicate dataset record: {key}")

        seen.add(key)

        if key not in split_index:
            raise ValueError(f"Missing split record: {key}")

        split_row = split_index[key]

        role_column = (
            "protocol_a_role"
            if protocol == "A"
            else "protocol_b_role"
        )

        role = split_row[role_column]

        image_path = _resolve_data_path(
            row["image_path"], root
        )

        if check_files and not image_path.is_file():
            raise FileNotFoundError(
                f"Image not found: {image_path}"
            )

        # Target adaptation (including optional OD-only adapt) and target test
        # masks are deliberately not exposed.
        is_target = (
            role in PROTOCOL_ROLES[protocol].get(
                "target_adapt", []
            )
            or role in PROTOCOL_ROLES[protocol].get(
                "target_test", []
            )
            or role in PROTOCOL_ROLES[protocol].get(
                "optional_od_adapt", []
            )
        )

        mask_path = None

        if not is_target and row["mask_path"]:
            mask_path = _resolve_data_path(
                row["mask_path"], root
            )

            if check_files and not mask_path.is_file():
                raise FileNotFoundError(
                    f"Mask not found: {mask_path}"
                )

        sample = ManifestSample(
            dataset=row["dataset"],
            split=row["split"],
            image_id=row["image_id"],
            role=role,
            image_path=image_path,
            mask_path=mask_path,
            has_gt=row["has_gt"].strip().lower() == "true",
        )

        for group_name, accepted_roles in (
            PROTOCOL_ROLES[protocol].items()
        ):
            if role in accepted_roles:
                groups[group_name].append(sample)

    if len(seen) != len(split_index):
        raise ValueError(
            "Dataset and split manifests have different records"
        )

    return groups


def print_manifest_summary(
    groups: dict[str, list[ManifestSample]]
) -> None:
    print("\n========== MANIFEST SUMMARY ==========")

    for name, samples in groups.items():
        datasets = {}

        for sample in samples:
            datasets[sample.dataset] = (
                datasets.get(sample.dataset, 0) + 1
            )

        print(f"\n{name}: {len(samples)} images")

        for dataset, count in sorted(datasets.items()):
            print(f"  {dataset}: {count}")

    print("\n======================================")
