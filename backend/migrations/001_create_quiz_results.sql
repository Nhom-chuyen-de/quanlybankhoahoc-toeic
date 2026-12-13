IF OBJECT_ID(N'dbo.ket_qua_quiz', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.ket_qua_quiz (
    id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    quiz_id       UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.quiz(id) ON DELETE CASCADE,
    hoc_vien_id   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
    diem          DECIMAL(5,2) NOT NULL,
    lan_lam_thu   INT NOT NULL DEFAULT 1,
    ngay_nop      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT ck_kqq_diem    CHECK (diem >= 0 AND diem <= 100),
    CONSTRAINT ck_kqq_lan_lam CHECK (lan_lam_thu >= 1),
    CONSTRAINT uq_kqq_lan_lam UNIQUE (quiz_id, hoc_vien_id, lan_lam_thu)
  );

  CREATE INDEX IX_ket_qua_quiz_hoc_vien_ngay
    ON dbo.ket_qua_quiz (hoc_vien_id, ngay_nop DESC);
END;
