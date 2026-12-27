"""Metrics for a single pair of binary segmentation masks.

OD masks must include the cup. Convert dataset labels to binary masks before
calling these functions (REFUGE: OD = mask != 255, OC = mask == 0).
"""

import numpy as np


def _mask(mask, name):
    result = np.asarray(mask)
    if result.ndim != 2:
        raise ValueError(f"{name} must be a two-dimensional binary mask")
    if not np.all((result == 0) | (result == 1)):
        raise ValueError(f"{name} must contain only 0 and 1")
    return result.astype(bool, copy=False)


def _pair(first, second, first_name, second_name):
    first = _mask(first, first_name)
    second = _mask(second, second_name)
    if first.shape != second.shape:
        raise ValueError(f"{first_name} and {second_name} must have the same shape")
    return first, second


def compute_dice(pred, gt):
    """Return Dice; two empty masks score 1.0."""
    pred, gt = _pair(pred, gt, "pred", "gt")
    total = np.count_nonzero(pred) + np.count_nonzero(gt)
    if total == 0:
        return 1.0
    return float(2 * np.count_nonzero(pred & gt) / total)


def compute_iou(pred, gt):
    """Return IoU; two empty masks score 1.0."""
    pred, gt = _pair(pred, gt, "pred", "gt")
    union = np.count_nonzero(pred | gt)
    if union == 0:
        return 1.0
    return float(np.count_nonzero(pred & gt) / union)


def compute_vcdr(od_mask, oc_mask):
    """Return (vertical cup/disc ratio, valid), with inclusive pixel heights.

    An empty disc makes the ratio undefined: return (None, False). An empty
    cup with a nonempty disc has height zero and a valid ratio of zero.
    """
    od, oc = _pair(od_mask, oc_mask, "od_mask", "oc_mask")
    od_rows = np.flatnonzero(np.any(od, axis=1))
    if od_rows.size == 0:
        return None, False
    oc_rows = np.flatnonzero(np.any(oc, axis=1))
    od_height = int(od_rows[-1] - od_rows[0] + 1)
    oc_height = int(oc_rows[-1] - oc_rows[0] + 1) if oc_rows.size else 0
    return oc_height / od_height, True


def compute_cdr_mae(pred_od, pred_oc, gt_od, gt_oc):
    """Return (absolute vCDR error, valid) for one image.

    Aggregate valid per-image errors with their arithmetic mean to obtain MAE;
    report the count of invalid images separately.
    """
    pred_od, gt_od = _pair(pred_od, gt_od, "pred_od", "gt_od")
    pred_cdr, pred_valid = compute_vcdr(pred_od, pred_oc)
    gt_cdr, gt_valid = compute_vcdr(gt_od, gt_oc)
    if not pred_valid or not gt_valid:
        return None, False
    return abs(pred_cdr - gt_cdr), True
