IF OBJECT_ID(N'dbo.yeu_cau_hoan_tien', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.yeu_cau_hoan_tien (
    ma_yeu_cau       UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    ma_thanh_toan    UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.thanh_toan(ma_thanh_toan),
    ma_hoc_vien      UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
    ly_do            NVARCHAR(500) NOT NULL,
    so_tien_hoan     DECIMAL(12,2) NOT NULL,
    trang_thai       NVARCHAR(20) NOT NULL DEFAULT N'cho xu ly',
    ngay_yeu_cau     DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    ma_admin_xu_ly   UNIQUEIDENTIFIER NULL REFERENCES dbo.nguoi_dung(id),
    ngay_xu_ly       DATETIME2 NULL,
    CONSTRAINT ck_hoan_tien_so_tien CHECK (so_tien_hoan >= 0),
    CONSTRAINT ck_hoan_tien_tt      CHECK (trang_thai IN (N'cho xu ly', N'da chap nhan', N'tu choi', N'da hoan tien'))
  );

  CREATE INDEX IX_yeu_cau_hoan_tien_hoc_vien_ngay
    ON dbo.yeu_cau_hoan_tien (ma_hoc_vien, ngay_yeu_cau DESC);
END;
