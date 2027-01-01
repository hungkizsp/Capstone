import numpy as np
import pytest

from up2d_ra.eval.metrics import compute_cdr_mae, compute_dice, compute_iou, compute_vcdr


@pytest.mark.parametrize("metric", [compute_dice, compute_iou])
def test_overlap_empty_identical_and_disjoint(metric):
    empty = np.zeros((3, 3), dtype=bool)
    one = empty.copy()
    one[0, 0] = True
    other = empty.copy()
    other[2, 2] = True
    assert metric(empty, empty) == 1.0
    assert metric(one, empty) == 0.0
    assert metric(empty, one) == 0.0
    assert metric(one, one) == 1.0
    assert metric(one, other) == 0.0


def test_overlap_partial():
    pred = [[1, 1], [0, 0]]
    gt = [[0, 1], [1, 0]]
    assert compute_dice(pred, gt) == pytest.approx(0.5)
    assert compute_iou(pred, gt) == pytest.approx(1 / 3)


def test_vcdr_inclusive_height_and_empty_cup():
    od = np.zeros((6, 4), dtype=bool)
    oc = od.copy()
    od[1:5, 1] = True
    oc[2:4, 1] = True
    assert compute_vcdr(od, oc) == (0.5, True)
    assert compute_vcdr(od, np.zeros_like(od)) == (0.0, True)
    assert compute_vcdr([[1]], [[1]]) == (1.0, True)


def test_vcdr_empty_od_is_invalid_even_with_nonempty_cup():
    assert compute_vcdr([[0]], [[0]]) == (None, False)
    assert compute_vcdr([[0]], [[1]]) == (None, False)


def test_cdr_error_and_invalid_discs():
    od = np.ones((4, 1), dtype=bool)
    cup = np.array([[0], [1], [1], [0]])
    empty = np.zeros_like(od)
    assert compute_cdr_mae(od, cup, od, empty) == (0.5, True)
    assert compute_cdr_mae(od, cup, od, cup) == (0.0, True)
    assert compute_cdr_mae(empty, empty, od, cup) == (None, False)
    assert compute_cdr_mae(od, cup, empty, empty) == (None, False)
    assert compute_cdr_mae(empty, empty, empty, empty) == (None, False)


@pytest.mark.parametrize("metric", [compute_dice, compute_iou, compute_vcdr])
def test_invalid_masks_rejected(metric):
    with pytest.raises(ValueError, match="same shape"):
        metric([[0]], [[0, 1]])
    with pytest.raises(ValueError, match="two-dimensional"):
        metric([0, 1], [0, 1])
    with pytest.raises(ValueError, match="only 0 and 1"):
        metric([[128]], [[0]])


def test_cdr_rejects_mismatched_images():
    with pytest.raises(ValueError, match="same shape"):
        compute_cdr_mae([[1]], [[1]], [[1, 1]], [[1, 1]])
