"""Generate visual onboarding figures from local FunduSegmenter datasets.

Produces two PNGs in the same directory:
1. dataset_visual_comparison.png: REFUGE vs Drishti-GS vs RIM-ONE-r3 (Original, Raw Mask, OD/OC Overlay, vCDR).
2. up2d_concepts_diagram.png: Visual intuition of Dice/IoU, Entropy/Uncertainty, and Prototype Filtering (RPF).
"""

import os
import numpy as np
from PIL import Image
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches

BASE_DATASETS = r"d:\TestDoan\testJusticeZzy\FunduSegmenter\Datasets"
OUT_DIR = os.path.dirname(os.path.abspath(__file__))

SAMPLES = [
    (
        "REFUGE (Source Domain)\nZeiss Visucam 500 - g0001.png",
        os.path.join(BASE_DATASETS, r"REFUGE\training\ROIs\images\g0001.png"),
        os.path.join(BASE_DATASETS, r"REFUGE\training\ROIs\masks\g0001.png"),
    ),
    (
        "Drishti-GS (Target 1)\nAravind Eye Hospital - drishtiGS_002.png",
        os.path.join(BASE_DATASETS, r"Drishti-GS\training\ROIs\images\drishtiGS_002.png"),
        os.path.join(BASE_DATASETS, r"Drishti-GS\training\ROIs\masks\drishtiGS_002.png"),
    ),
    (
        "RIM-ONE-r3 (Target 2)\nCanarias Hospital - G-1-L.png",
        os.path.join(BASE_DATASETS, r"RIM-ONE-r3\training\ROIs\images\G-1-L.png"),
        os.path.join(BASE_DATASETS, r"RIM-ONE-r3\training\ROIs\masks\G-1-L.png"),
    ),
]


def load_mask_classes(mask_path: str) -> np.ndarray:
    """Convert raw PNG mask (255=BG, 128=OD rim, 0=OC) to class IDs (0=BG, 1=OD_rim, 2=OC)."""
    arr = np.asarray(Image.open(mask_path))
    if arr.ndim == 3:
        arr = arr[:, :, 0]
    cls = np.zeros_like(arr, dtype=np.uint8)
    cls[arr == 128] = 1
    cls[arr == 0] = 2
    return arr, cls


def vertical_diameter(binary_mask: np.ndarray):
    """Return (y_min, y_max, x_center, height_px) for a binary mask."""
    ys, xs = np.where(binary_mask)
    if len(ys) == 0:
        return None
    y_min, y_max = int(ys.min()), int(ys.max())
    x_center = int(np.mean(xs))
    return y_min, y_max, x_center, (y_max - y_min + 1)


def make_dataset_comparison():
    fig, axes = plt.subplots(3, 4, figsize=(16, 12.5), dpi=150)
    col_titles = [
        "1. Anh goc ROI (800x800)\n(Quan sat Domain Shift)",
        "2. Mask goc (Raw PNG)\nTrang=255, Xam=128, Den=0",
        "3. Overlay OD (Xanh la) & OC (Do)\nOD = Vien + Lom (Class 1 + 2)",
        "4. Do duong kinh doc tinh vCDR\nvCDR = Chieu cao OC / Chieu cao OD",
    ]

    for col, title in enumerate(col_titles):
        axes[0, col].set_title(title, fontsize=11, fontweight="bold", pad=10)

    for row, (label, img_path, mask_path) in enumerate(SAMPLES):
        img = np.asarray(Image.open(img_path).convert("RGB"))
        raw_mask, cls_mask = load_mask_classes(mask_path)

        od_mask = (cls_mask == 1) | (cls_mask == 2)
        oc_mask = cls_mask == 2

        # Col 0: Original ROI
        axes[row, 0].imshow(img)
        axes[row, 0].set_ylabel(label, fontsize=10, fontweight="bold", labelpad=10)

        # Col 1: Raw mask
        axes[row, 1].imshow(raw_mask, cmap="gray", vmin=0, vmax=255)
        axes[row, 1].text(
            18, 22, "255 = Background\n128 = OD rim\n  0 = OC (Cup)",
            color="yellow", fontsize=8.5, fontweight="bold", va="top",
            bbox=dict(boxstyle="round,pad=0.35", facecolor="black", alpha=0.72),
        )

        # Col 2: Transparent Overlay
        overlay = img.astype(np.float32).copy()
        rim_only = cls_mask == 1
        # Green tint for OD rim, Red tint for OC
        overlay[rim_only] = 0.62 * overlay[rim_only] + 0.38 * np.array([0, 230, 80])
        overlay[oc_mask] = 0.55 * overlay[oc_mask] + 0.45 * np.array([255, 60, 60])
        axes[row, 2].imshow(overlay.astype(np.uint8))
        axes[row, 2].text(
            18, 22,
            f"OD area: {int(od_mask.sum()):,} px\nOC area: {int(oc_mask.sum()):,} px",
            color="white", fontsize=8.5, fontweight="bold", va="top",
            bbox=dict(boxstyle="round,pad=0.35", facecolor="black", alpha=0.72),
        )

        # Col 3: vCDR measurement
        axes[row, 3].imshow(overlay.astype(np.uint8))
        od_span = vertical_diameter(od_mask)
        oc_span = vertical_diameter(oc_mask)
        if od_span and oc_span:
            od_y0, od_y1, od_xc, od_h = od_span
            oc_y0, oc_y1, oc_xc, oc_h = oc_span
            vcdr = oc_h / od_h
            # Shift lines slightly horizontally so both are clearly visible
            axes[row, 3].plot([od_xc - 18, od_xc - 18], [od_y0, od_y1], color="#00FF66", linewidth=2.8, label=f"OD H={od_h}px")
            axes[row, 3].plot([oc_xc + 18, oc_xc + 18], [oc_y0, oc_y1], color="#FF3333", linewidth=2.8, label=f"OC H={oc_h}px")
            axes[row, 3].text(
                18, 22,
                f"OD height = {od_h} px\nOC height = {oc_h} px\nvCDR = {vcdr:.3f}",
                color="white", fontsize=8.8, fontweight="bold", va="top",
                bbox=dict(boxstyle="round,pad=0.35", facecolor="black", alpha=0.75),
            )

        for col in range(4):
            axes[row, col].set_xticks([])
            axes[row, col].set_yticks([])

    fig.suptitle(
        "Minh hoa Du lieu Thuc te: Domain Shift, Mask (0/128/255), OD/OC & Chi so vCDR",
        fontsize=14, fontweight="bold", y=0.985,
    )
    plt.tight_layout(rect=[0, 0, 1, 0.965])
    out_path = os.path.join(OUT_DIR, "dataset_visual_comparison.png")
    plt.savefig(out_path, dpi=150)
    plt.close(fig)
    print("Saved:", out_path)


def make_concepts_diagram():
    fig, axes = plt.subplots(1, 3, figsize=(16, 5.2), dpi=150)

    # Panel 1: Dice vs IoU on an 8x8 toy grid
    ax = axes[0]
    grid = np.zeros((8, 8, 3), dtype=np.float32) + 0.92
    gt = np.zeros((8, 8), dtype=bool)
    pred = np.zeros((8, 8), dtype=bool)
    gt[2:6, 2:6] = True       # 16 pixels
    pred[3:7, 2:6] = True     # 16 pixels, overlap = 3x4 = 12 pixels
    tp = gt & pred            # 12
    fn = gt & (~pred)         # 4
    fp = pred & (~gt)         # 4
    grid[tp] = [0.20, 0.75, 0.35]   # Green = Correct overlap
    grid[fn] = [0.25, 0.50, 0.95]   # Blue = Missed GT
    grid[fp] = [0.95, 0.35, 0.30]   # Red = False alarm
    ax.imshow(grid)
    for x in np.arange(-0.5, 8, 1):
        ax.axvline(x, color="white", lw=1)
        ax.axhline(x, color="white", lw=1)
    dice = 2 * tp.sum() / (gt.sum() + pred.sum())
    iou = tp.sum() / (gt | pred).sum()
    ax.set_title(f"1. Cach tinh Dice & IoU (Luoi 8x8)\nDice = {dice:.2f} | IoU = {iou:.2f}", fontsize=11, fontweight="bold")
    ax.set_xlabel(f"Xanh la (Trung): {tp.sum()} px | Xanh duong (Thieu): {fn.sum()} px | Do (Du): {fp.sum()} px", fontsize=9)
    ax.set_xticks([])
    ax.set_yticks([])

    # Panel 2: Entropy / Uncertainty Intuition
    ax = axes[1]
    classes = ["Nen (BG)", "Vien OD", "Lom OC"]
    x = np.arange(len(classes))
    w = 0.35
    p_low = [0.97, 0.02, 0.01]
    p_high = [0.04, 0.49, 0.47]
    h_low = -sum(p * np.log(p) for p in p_low)
    h_high = -sum(p * np.log(p) for p in p_high)
    ax.bar(x - w / 2, p_low, width=w, color="#2E7D32", label=f"Pixel chac chan (H={h_low:.2f})")
    ax.bar(x + w / 2, p_high, width=w, color="#E65100", label=f"Pixel ranh gioi mo (H={h_high:.2f})")
    ax.set_ylim(0, 1.15)
    ax.set_xticks(x)
    ax.set_xticklabels(classes, fontsize=9.5, fontweight="bold")
    ax.set_ylabel("Xac suat du doan", fontsize=9.5)
    ax.set_title("2. Uncertainty (Entropy) la gi?\nEntropy cao = Mo hinh dang phan van", fontsize=11, fontweight="bold")
    ax.legend(loc="upper right", fontsize=8.5)
    ax.grid(axis="y", linestyle="--", alpha=0.4)

    # Panel 3: RPF Prototype Filtering Intuition
    ax = axes[2]
    rng = np.random.default_rng(42)
    od_pts = rng.normal([2.0, 2.2], 0.35, size=(18, 2))
    oc_pts = rng.normal([5.2, 4.8], 0.35, size=(18, 2))
    ax.scatter(od_pts[:, 0], od_pts[:, 1], c="#2E7D32", alpha=0.65, s=45, label="Feature vung OD")
    ax.scatter(oc_pts[:, 0], oc_pts[:, 1], c="#1565C0", alpha=0.65, s=45, label="Feature vung OC")
    ax.scatter([2.0], [2.2], c="#1B5E20", marker="*", s=260, edgecolors="black", label="Prototype OD")
    ax.scatter([5.2], [4.8], c="#0D47A1", marker="*", s=260, edgecolors="black", label="Prototype OC")
    # Noisy pseudo-label pixel
    ax.scatter([2.35], [2.45], c="red", marker="X", s=180, edgecolors="black", zorder=5, label="Pixel nhieu (RPF loc bo)")
    ax.annotate(
        "Dau ra doan la OC,\nnhung dac trung nam\nsat Prototype OD -> LOC!",
        xy=(2.35, 2.45), xytext=(3.1, 1.25),
        arrowprops=dict(arrowstyle="->", color="red", lw=1.8),
        fontsize=8.5, fontweight="bold", color="#B71C1C",
        bbox=dict(boxstyle="round,pad=0.3", facecolor="#FFEBEE", edgecolor="#E57373"),
    )
    ax.set_xlim(0.8, 6.4)
    ax.set_ylim(0.8, 6.2)
    ax.set_title("3. Refined Prototype Filtering (RPF)\nKiem tra cheo bang dac trung dai dien", fontsize=11, fontweight="bold")
    ax.set_xlabel("Chieu dac trung 1", fontsize=9)
    ax.set_ylabel("Chieu dac trung 2", fontsize=9)
    ax.legend(loc="upper left", fontsize=7.8)
    ax.grid(True, linestyle="--", alpha=0.35)

    fig.suptitle(
        "Minh hoa Truc quan Cac Thuat ngu Cot loi trong Danh gia & UP2D",
        fontsize=14, fontweight="bold", y=0.99,
    )
    plt.tight_layout(rect=[0, 0, 1, 0.94])
    out_path = os.path.join(OUT_DIR, "up2d_concepts_diagram.png")
    plt.savefig(out_path, dpi=150)
    plt.close(fig)
    print("Saved:", out_path)


if __name__ == "__main__":
    make_dataset_comparison()
    make_concepts_diagram()
