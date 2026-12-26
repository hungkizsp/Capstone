-- UP2D-RA PostgreSQL Database Schema (Version 1.0)
-- Database: up2d_ra

CREATE TABLE IF NOT EXISTS users (
    id              BIGSERIAL PRIMARY KEY,
    username        VARCHAR(64) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(120) NOT NULL,
    role            VARCHAR(32) NOT NULL DEFAULT 'RESEARCHER',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS datasets (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    domain_role         VARCHAR(32) NOT NULL, -- SOURCE, TARGET_ADAPT, TARGET_TEST, OPTIONAL
    protocol_type       VARCHAR(16) NOT NULL, -- A, B, BOTH
    root_path           TEXT NOT NULL,
    manifest_path       TEXT,
    image_count         INT NOT NULL DEFAULT 0,
    license_note        TEXT,
    is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS models (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    architecture        VARCHAR(100) NOT NULL, -- e.g. DeepLabV3+_MobileNetV2, DUNet
    method_type         VARCHAR(32) NOT NULL,  -- SOURCE_BASELINE, UP2D, COMPARISON
    code_version        VARCHAR(64),
    checkpoint_path     TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS experiments (
    id                  BIGSERIAL PRIMARY KEY,
    owner_id            BIGINT REFERENCES users(id),
    dataset_id          BIGINT REFERENCES datasets(id),
    model_id            BIGINT REFERENCES models(id),
    name                VARCHAR(150) NOT NULL,
    method              VARCHAR(64) NOT NULL,  -- SOURCE_ONLY, VANILLA, UP2D_FULL, ABLATION, etc.
    protocol_type       VARCHAR(16) NOT NULL,  -- A or B
    seed                INT NOT NULL DEFAULT 112316,
    config_json         JSONB NOT NULL DEFAULT '{}'::jsonb,
    status              VARCHAR(32) NOT NULL DEFAULT 'QUEUED', -- QUEUED, PREPARING, RUNNING, EVALUATING, COMPLETED, FAILED, CANCELLED
    progress_percent    INT NOT NULL DEFAULT 0,
    current_epoch       INT NOT NULL DEFAULT 0,
    total_epochs        INT NOT NULL DEFAULT 0,
    error_summary       TEXT,
    started_at          TIMESTAMPTZ,
    finished_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS experiment_metrics (
    id                  BIGSERIAL PRIMARY KEY,
    experiment_id       BIGINT NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    split_name          VARCHAR(32) NOT NULL, -- val, test, adapt
    metric_name         VARCHAR(32) NOT NULL, -- Dice, IoU, ASSD, vCDR, CDR_MAE, Loss
    structure           VARCHAR(16) NOT NULL, -- OD, OC, MEAN, ALL
    metric_value        DOUBLE PRECISION NOT NULL,
    ci_low              DOUBLE PRECISION,
    ci_high             DOUBLE PRECISION,
    epoch_step          INT,
    recorded_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS artifacts (
    id                  BIGSERIAL PRIMARY KEY,
    experiment_id       BIGINT NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    artifact_type       VARCHAR(32) NOT NULL, -- CHECKPOINT, MASK, CONTOUR, LOG, REPORT
    file_path           TEXT NOT NULL,
    checksum_sha256     VARCHAR(64),
    size_bytes          BIGINT DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id                  BIGSERIAL PRIMARY KEY,
    actor_id            BIGINT REFERENCES users(id),
    action              VARCHAR(64) NOT NULL,
    target_type         VARCHAR(64) NOT NULL,
    target_id           BIGINT,
    outcome             VARCHAR(32) NOT NULL, -- SUCCESS, DENIED, FAILED
    detail              TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_experiments_status ON experiments(status);
CREATE INDEX IF NOT EXISTS idx_metrics_exp_id ON experiment_metrics(experiment_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_exp_id ON artifacts(experiment_id);
