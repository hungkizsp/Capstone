import os


def test_manifests_exist():
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    assert os.path.exists(os.path.join(root, "manifests", "dataset_manifest.csv"))
    assert os.path.exists(os.path.join(root, "manifests", "split_id_manifest.csv"))


def test_worker_health():
    from up2d_ra.worker.app import health

    res = health()
    assert res["status"] == "ok"
