IF OBJECT_ID(N'dbo.yeu_cau_hoan_tien', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.yeu_cau_hoan_tien (
    ma_yeu_cau UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_yeu_cau_hoan_tien PRIMARY KEY DEFAULT NEWID(),
    ma_don_hang UNIQUEIDENTIFIER NOT NULL,
    nguoi_dung_id UNIQUEIDENTIFIER NOT NULL,
    ly_do NVARCHAR(2000) NOT NULL,
    trang_thai NVARCHAR(30) NOT NULL CONSTRAINT DF_yeu_cau_hoan_tien_trang_thai DEFAULT N'pending',
    ngay_tao DATETIME2 NOT NULL CONSTRAINT DF_yeu_cau_hoan_tien_ngay_tao DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_yeu_cau_hoan_tien_don_hang FOREIGN KEY (ma_don_hang) REFERENCES dbo.don_hang(ma_don_hang),
    CONSTRAINT FK_yeu_cau_hoan_tien_nguoi_dung FOREIGN KEY (nguoi_dung_id) REFERENCES dbo.nguoi_dung(id),
    CONSTRAINT UQ_yeu_cau_hoan_tien_don_hang UNIQUE (ma_don_hang)
  );

  CREATE INDEX IX_yeu_cau_hoan_tien_nguoi_dung_ngay
    ON dbo.yeu_cau_hoan_tien (nguoi_dung_id, ngay_tao DESC);
END;
