IF OBJECT_ID(N'dbo.yeu_cau_hoan_tien', N'U') IS NULL
BEGIN
  ;THROW 50001, N'Run the base schema and refund request migration before this migration.', 1;
END;
GO

IF EXISTS (
  SELECT 1
  FROM sys.check_constraints
  WHERE name = N'ck_hoan_tien_tt'
    AND parent_object_id = OBJECT_ID(N'dbo.yeu_cau_hoan_tien')
)
  ALTER TABLE dbo.yeu_cau_hoan_tien DROP CONSTRAINT ck_hoan_tien_tt;
GO

IF EXISTS (
  SELECT 1
  FROM sys.check_constraints
  WHERE name = N'ck_hoan_tien_trang_thai'
    AND parent_object_id = OBJECT_ID(N'dbo.yeu_cau_hoan_tien')
)
  ALTER TABLE dbo.yeu_cau_hoan_tien DROP CONSTRAINT ck_hoan_tien_trang_thai;
GO

UPDATE dbo.yeu_cau_hoan_tien
SET trang_thai = N'da chap nhan'
WHERE trang_thai = N'da duyet';
GO

ALTER TABLE dbo.yeu_cau_hoan_tien
ADD CONSTRAINT ck_hoan_tien_trang_thai
CHECK (trang_thai IN (N'cho xu ly', N'da chap nhan', N'tu choi', N'da hoan tien'));
GO
