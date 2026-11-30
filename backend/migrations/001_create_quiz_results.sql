IF OBJECT_ID(N'dbo.ket_qua_quiz', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.ket_qua_quiz (
    id UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_ket_qua_quiz PRIMARY KEY DEFAULT NEWID(),
    quiz_id UNIQUEIDENTIFIER NOT NULL,
    hoc_vien_id UNIQUEIDENTIFIER NOT NULL,
    diem_so DECIMAL(5, 2) NOT NULL,
    so_cau_dung INT NOT NULL,
    tong_so_cau INT NOT NULL,
    ngay_nop DATETIME2 NOT NULL CONSTRAINT DF_ket_qua_quiz_ngay_nop DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_ket_qua_quiz_quiz FOREIGN KEY (quiz_id) REFERENCES dbo.quiz(id),
    CONSTRAINT FK_ket_qua_quiz_hoc_vien FOREIGN KEY (hoc_vien_id) REFERENCES dbo.nguoi_dung(id),
    CONSTRAINT CK_ket_qua_quiz_diem CHECK (diem_so >= 0 AND diem_so <= 100),
    CONSTRAINT CK_ket_qua_quiz_so_cau CHECK (so_cau_dung >= 0 AND tong_so_cau > 0 AND so_cau_dung <= tong_so_cau)
  );

  CREATE INDEX IX_ket_qua_quiz_hoc_vien_ngay
    ON dbo.ket_qua_quiz (hoc_vien_id, ngay_nop DESC);
END;
