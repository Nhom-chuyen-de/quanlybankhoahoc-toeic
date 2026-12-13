/* ================================================================
   QUAN LY DAO TAO ONLINE - DATABASE HOP NHAT (DA SUA LOI)
   Phien ban: FIXED v2.0
   Ngay sua: 2026-10-28

   DANH SACH SUA LOI:
   [FIX-01] bai_kiem_tra: Bo sung day du CHECK constraint bi thieu
   [FIX-02] bai_kiem_tra: Them ngay_bat_dau, ngay_ket_thuc, ngay_cap_nhat
   [FIX-03] Trigger DELETE: Sua 7 trigger dung 'inserted' cho su kien DELETE
   [FIX-04] trg_bai_lam_phan_quyen: Cho phep giang vien cham diem
   [FIX-05] trg_lich_hoc_phan_quyen_trung: Sua logic kiem tra trung phong/NULL
   [FIX-06] Them ngay_cap_nhat vao 9 bang con thieu + trigger tu dong cap nhat
   [FIX-07] Them CHECK khoa_hoc.gia IS NOT NULL khi hien_thi = 1
   [FIX-08] Them trigger tu dong tang ma_giam_gia.so_luot_da_dung
   [FIX-09] Them trigger kiem tra lich_hoc.ngay_hoc trong khoang lop hoc
   [FIX-10] Them sp_settriggerorder de dam bao thu tu trigger nguoi_dung
   [FIX-11] Them bang tien_do_hoc, chung_chi, danh_gia_khoa_hoc
   [FIX-12] Them index con thieu

   Nen tang: Microsoft SQL Server 2016+
   ================================================================ */

USE master;
GO

IF DB_ID(N'QuanLyDaoTao_HopNhat') IS NULL
BEGIN
    CREATE DATABASE QuanLyDaoTao_HopNhat;
END
GO

USE QuanLyDaoTao_HopNhat;
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

/* ================================================================
   0. CAU HINH PHAN QUYEN UNG DUNG
   ================================================================ */

IF OBJECT_ID(N'dbo.nguoi_dung', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.nguoi_dung (
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        ho_ten              NVARCHAR(100) NOT NULL,
        email               NVARCHAR(150) NOT NULL,
        mat_khau_hash       NVARCHAR(255) NOT NULL,
        so_dien_thoai       NVARCHAR(20) NULL,
        anh_dai_dien        NVARCHAR(255) NULL,
        vai_tro             NVARCHAR(20) NOT NULL DEFAULT N'hoc vien',
        trang_thai          NVARCHAR(20) NOT NULL DEFAULT N'dang hoat dong',
        lan_dang_nhap_cuoi  DATETIME2 NULL,
        ngay_tao            DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat       DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT pk_nguoi_dung PRIMARY KEY (id),
        CONSTRAINT ck_nguoi_dung_vai_tro
            CHECK (vai_tro IN (N'quan tri vien', N'giang vien', N'hoc vien')),
        CONSTRAINT ck_nguoi_dung_trang_thai
            CHECK (trang_thai IN (N'dang hoat dong', N'ngung hoat dong', N'bi khoa', N'da xoa')),
        CONSTRAINT ck_nguoi_dung_email
            CHECK (email LIKE '%_@__%.__%' AND email NOT LIKE '% %'),
        CONSTRAINT ck_nguoi_dung_sdt
            CHECK (so_dien_thoai IS NULL OR so_dien_thoai NOT LIKE '%[^0-9+()-]%')
    );
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE name = N'uq_nguoi_dung_email_active'
      AND object_id = OBJECT_ID(N'dbo.nguoi_dung')
)
BEGIN
    CREATE UNIQUE INDEX uq_nguoi_dung_email_active
    ON dbo.nguoi_dung(email)
    WHERE trang_thai <> N'da xoa';
END
GO

CREATE OR ALTER FUNCTION dbo.fn_CurrentUserId()
RETURNS UNIQUEIDENTIFIER
AS
BEGIN
    RETURN TRY_CONVERT(UNIQUEIDENTIFIER, SESSION_CONTEXT(N'UserId'));
END
GO

CREATE OR ALTER FUNCTION dbo.fn_IsActiveUser(@UserId UNIQUEIDENTIFIER)
RETURNS BIT
AS
BEGIN
    DECLARE @r BIT = 0;
    IF EXISTS (
        SELECT 1 FROM dbo.nguoi_dung
        WHERE id = @UserId AND trang_thai = N'dang hoat dong'
    ) SET @r = 1;
    RETURN @r;
END
GO

CREATE OR ALTER FUNCTION dbo.fn_IsAdmin()
RETURNS BIT
AS
BEGIN
    DECLARE @uid UNIQUEIDENTIFIER = dbo.fn_CurrentUserId();
    RETURN CASE WHEN EXISTS (
        SELECT 1 FROM dbo.nguoi_dung
        WHERE id = @uid AND vai_tro = N'quan tri vien'
              AND trang_thai = N'dang hoat dong'
    ) THEN 1 ELSE 0 END;
END
GO

CREATE OR ALTER FUNCTION dbo.fn_IsTeacher()
RETURNS BIT
AS
BEGIN
    DECLARE @uid UNIQUEIDENTIFIER = dbo.fn_CurrentUserId();
    RETURN CASE WHEN EXISTS (
        SELECT 1 FROM dbo.nguoi_dung
        WHERE id = @uid AND vai_tro = N'giang vien'
              AND trang_thai = N'dang hoat dong'
    ) THEN 1 ELSE 0 END;
END
GO

CREATE OR ALTER FUNCTION dbo.fn_IsStudent()
RETURNS BIT
AS
BEGIN
    DECLARE @uid UNIQUEIDENTIFIER = dbo.fn_CurrentUserId();
    RETURN CASE WHEN EXISTS (
        SELECT 1 FROM dbo.nguoi_dung
        WHERE id = @uid AND vai_tro = N'hoc vien'
              AND trang_thai = N'dang hoat dong'
    ) THEN 1 ELSE 0 END;
END
GO

CREATE OR ALTER PROCEDURE dbo.sp_SetCurrentUser
    @UserId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (
        SELECT 1 FROM dbo.nguoi_dung
        WHERE id = @UserId AND trang_thai = N'dang hoat dong'
    )
        THROW 50001, N'Nguoi dung khong ton tai hoac dang bi khoa/ngung hoat dong.', 1;
    EXEC sys.sp_set_session_context @key=N'UserId', @value=@UserId;
END
GO

/* ================================================================
   1. NGUOI DUNG - TRIGGERS
   ================================================================ */

CREATE OR ALTER TRIGGER dbo.trg_nguoi_dung_cap_nhat
ON dbo.nguoi_dung
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE nd SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.nguoi_dung nd JOIN inserted i ON i.id = nd.id;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_nguoi_dung_bao_ve_admin_cuoi
ON dbo.nguoi_dung
AFTER UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM deleted d
        WHERE d.vai_tro = N'quan tri vien' AND d.trang_thai <> N'da xoa'
          AND NOT EXISTS (
              SELECT 1 FROM inserted i
              WHERE i.id = d.id AND i.vai_tro = N'quan tri vien'
                AND i.trang_thai <> N'da xoa'
          )
          AND (SELECT COUNT(*) FROM dbo.nguoi_dung
               WHERE vai_tro = N'quan tri vien' AND trang_thai <> N'da xoa') = 0
    )
        THROW 50002, N'Khong the xoa/ha quyen quan tri vien cuoi cung.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_nguoi_dung_phan_quyen
ON dbo.nguoi_dung
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @uid UNIQUEIDENTIFIER = dbo.fn_CurrentUserId();
    IF @uid IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND (EXISTS (SELECT 1 FROM inserted i WHERE i.id <> @uid)
            OR EXISTS (SELECT 1 FROM deleted d WHERE d.id <> @uid))
    BEGIN;
        THROW 50003, N'Chi quan tri vien moi duoc quan ly nguoi dung khac.', 1;
    END
    IF @uid IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i JOIN deleted d ON d.id = i.id
           WHERE i.vai_tro <> d.vai_tro)
    BEGIN;
        THROW 50004, N'Khong duoc tu y thay doi vai tro.', 1;
    END
END
GO

/* [FIX-10] Dat thu tu trigger: bao_ve_admin_cuoi chay CUOI CUNG */
EXEC sys.sp_settriggerorder
    @triggername = N'dbo.trg_nguoi_dung_bao_ve_admin_cuoi',
    @order       = N'Last',
    @stmttype    = N'UPDATE';
GO
EXEC sys.sp_settriggerorder
    @triggername = N'dbo.trg_nguoi_dung_bao_ve_admin_cuoi',
    @order       = N'Last',
    @stmttype    = N'DELETE';
GO

/* ================================================================
   2. DANH MUC - KHOA HOC
   ================================================================ */
IF OBJECT_ID(N'dbo.danh_muc_khoa_hoc', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.danh_muc_khoa_hoc (
        id           UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ten_danh_muc NVARCHAR(100) NOT NULL UNIQUE,
        ngay_tao     DATETIME2 NOT NULL DEFAULT SYSDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.khoa_hoc', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.khoa_hoc (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ten_khoa_hoc  NVARCHAR(200) NOT NULL,
        danh_muc_id   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.danh_muc_khoa_hoc(id),
        mo_ta         NVARCHAR(MAX) NULL,
        trinh_do      NVARCHAR(20) NOT NULL DEFAULT N'co ban',
        trang_thai    NVARCHAR(20) NOT NULL DEFAULT N'nhap',
        loai_ky_thi   NVARCHAR(20) NOT NULL DEFAULT N'khong ap dung',
        gia           DECIMAL(12,2) NULL,
        nguoi_tao_id  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ngay_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_khoa_hoc_trinh_do   CHECK (trinh_do IN (N'co ban', N'trung cap', N'nang cao')),
        CONSTRAINT ck_khoa_hoc_trang_thai CHECK (trang_thai IN (N'nhap', N'da xuat ban', N'da luu tru')),
        CONSTRAINT ck_khoa_hoc_loai_ky_thi CHECK (loai_ky_thi IN (N'TOEIC', N'IELTS', N'khong ap dung')),
        CONSTRAINT ck_khoa_hoc_gia        CHECK (gia IS NULL OR gia >= 0),
        CONSTRAINT uq_khoa_hoc_ten_danh_muc UNIQUE (danh_muc_id, ten_khoa_hoc)
    );
END
GO

IF COL_LENGTH(N'dbo.khoa_hoc', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.khoa_hoc ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_kh_ngay_cap_nhat DEFAULT SYSDATETIME();
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_khoa_hoc_trang_thai' AND object_id = OBJECT_ID(N'dbo.khoa_hoc'))
    CREATE INDEX idx_khoa_hoc_trang_thai ON dbo.khoa_hoc(trang_thai);
GO

CREATE OR ALTER FUNCTION dbo.fn_CanManageCourse(@KhoaHocId UNIQUEIDENTIFIER)
RETURNS BIT
AS
BEGIN
    DECLARE @uid UNIQUEIDENTIFIER = dbo.fn_CurrentUserId();
    RETURN CASE WHEN dbo.fn_IsAdmin() = 1 OR EXISTS (
        SELECT 1 FROM dbo.khoa_hoc WHERE id = @KhoaHocId AND nguoi_tao_id = @uid
    ) THEN 1 ELSE 0 END;
END
GO

/* [FIX-03] Doi sang AFTER INSERT, UPDATE; DELETE xu ly o Section 15 */
CREATE OR ALTER TRIGGER dbo.trg_khoa_hoc_phan_quyen
ON dbo.khoa_hoc
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM inserted i WHERE dbo.fn_CanManageCourse(i.id) = 0)
        THROW 50010, N'Chi admin hoac nguoi tao khoa hoc moi duoc quan ly khoa hoc.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_khoa_hoc_cap_nhat
ON dbo.khoa_hoc
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE kh SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.khoa_hoc kh JOIN inserted i ON i.id = kh.id;
END
GO

/* ================================================================
   3. LOP HOC - GHI DANH
   [FIX-06] Them ngay_cap_nhat
   ================================================================ */
IF OBJECT_ID(N'dbo.lop_hoc', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.lop_hoc (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        khoa_hoc_id   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.khoa_hoc(id),
        ten_lop       NVARCHAR(100) NOT NULL,
        giao_vien_id  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        si_so_toi_da  INT NOT NULL,
        ngay_bat_dau  DATE NOT NULL,
        ngay_ket_thuc DATE NOT NULL,
        trang_thai    NVARCHAR(20) NOT NULL DEFAULT N'sap dien ra',
        ngay_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_lop_hoc_si_so     CHECK (si_so_toi_da > 0),
        CONSTRAINT ck_lop_hoc_trang_thai CHECK (trang_thai IN (N'sap dien ra', N'dang dien ra', N'da hoan thanh', N'da huy')),
        CONSTRAINT ck_lop_hoc_ngay      CHECK (ngay_ket_thuc > ngay_bat_dau),
        CONSTRAINT uq_lop_hoc_ten       UNIQUE (khoa_hoc_id, ten_lop)
    );
END
GO

IF COL_LENGTH(N'dbo.lop_hoc', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.lop_hoc ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_lh_ngay_cap_nhat DEFAULT SYSDATETIME();
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_lop_hoc_giao_vien' AND object_id = OBJECT_ID(N'dbo.lop_hoc'))
    CREATE INDEX idx_lop_hoc_giao_vien ON dbo.lop_hoc(giao_vien_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_lop_hoc_cap_nhat
ON dbo.lop_hoc AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE lh SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.lop_hoc lh JOIN inserted i ON i.id = lh.id;
END
GO

CREATE OR ALTER FUNCTION dbo.fn_CanManageClass(@LopId UNIQUEIDENTIFIER)
RETURNS BIT
AS
BEGIN
    DECLARE @uid UNIQUEIDENTIFIER = dbo.fn_CurrentUserId();
    RETURN CASE WHEN dbo.fn_IsAdmin() = 1 OR EXISTS (
        SELECT 1 FROM dbo.lop_hoc WHERE id = @LopId AND giao_vien_id = @uid
    ) THEN 1 ELSE 0 END;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_lop_hoc_kiem_tra_giao_vien
ON dbo.lop_hoc AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM inserted i
        WHERE NOT EXISTS (
            SELECT 1 FROM dbo.nguoi_dung nd
            WHERE nd.id = i.giao_vien_id AND nd.vai_tro = N'giang vien'
              AND nd.trang_thai = N'dang hoat dong'
        )
    )
        THROW 50011, N'giao_vien_id phai la giang vien dang hoat dong.', 1;

    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM inserted i WHERE i.giao_vien_id <> dbo.fn_CurrentUserId())
        THROW 50012, N'Giang vien chi duoc tao/quan ly lop do minh phu trach.', 1;
END
GO

IF OBJECT_ID(N'dbo.ghi_danh', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ghi_danh (
        lop_hoc_id    UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.lop_hoc(id) ON DELETE CASCADE,
        hoc_vien_id   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ngay_ghi_danh DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        trang_thai    NVARCHAR(20) NOT NULL DEFAULT N'dang hoc',
        diem_muc_tieu DECIMAL(5,2) NULL,
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT pk_ghi_danh PRIMARY KEY (lop_hoc_id, hoc_vien_id),
        CONSTRAINT ck_ghi_danh_trang_thai CHECK (trang_thai IN (N'dang hoc', N'da nghi'))
    );
END
GO

IF COL_LENGTH(N'dbo.ghi_danh', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.ghi_danh ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_gd_ngay_cap_nhat DEFAULT SYSDATETIME();
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_ghi_danh_hoc_vien' AND object_id = OBJECT_ID(N'dbo.ghi_danh'))
    CREATE INDEX idx_ghi_danh_hoc_vien ON dbo.ghi_danh(hoc_vien_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_ghi_danh_cap_nhat
ON dbo.ghi_danh AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE gd SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.ghi_danh gd
    JOIN inserted i ON i.lop_hoc_id = gd.lop_hoc_id AND i.hoc_vien_id = gd.hoc_vien_id;
END
GO

CREATE OR ALTER FUNCTION dbo.fn_IsEnrolled(@LopId UNIQUEIDENTIFIER, @HocVienId UNIQUEIDENTIFIER)
RETURNS BIT AS
BEGIN
    RETURN CASE WHEN EXISTS (
        SELECT 1 FROM dbo.ghi_danh
        WHERE lop_hoc_id = @LopId AND hoc_vien_id = @HocVienId AND trang_thai = N'dang hoc'
    ) THEN 1 ELSE 0 END;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_ghi_danh_kiem_tra
ON dbo.ghi_danh AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM inserted i
        WHERE NOT EXISTS (
            SELECT 1 FROM dbo.nguoi_dung nd
            WHERE nd.id = i.hoc_vien_id AND nd.vai_tro = N'hoc vien'
              AND nd.trang_thai = N'dang hoat dong'
        )
    )
        THROW 50013, N'hoc_vien_id phai la hoc vien dang hoat dong.', 1;

    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i JOIN dbo.lop_hoc l ON l.id = i.lop_hoc_id
           WHERE NOT (
               (dbo.fn_IsTeacher() = 1 AND l.giao_vien_id = dbo.fn_CurrentUserId())
               OR (dbo.fn_IsStudent() = 1 AND i.hoc_vien_id = dbo.fn_CurrentUserId())
           )
       )
        THROW 50014, N'Khong co quyen thay doi ban ghi ghi danh nay.', 1;

    IF EXISTS (
        SELECT i.lop_hoc_id FROM inserted i WHERE i.trang_thai = N'dang hoc'
        GROUP BY i.lop_hoc_id
        HAVING (SELECT COUNT(*) FROM dbo.ghi_danh gd
                WHERE gd.lop_hoc_id = i.lop_hoc_id AND gd.trang_thai = N'dang hoc')
             > (SELECT si_so_toi_da FROM dbo.lop_hoc WHERE id = i.lop_hoc_id)
    )
        THROW 50015, N'Lop hoc da dat si so toi da.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.lop_hoc l ON l.id = i.lop_hoc_id
        JOIN dbo.khoa_hoc k ON k.id = l.khoa_hoc_id
        WHERE i.diem_muc_tieu IS NOT NULL AND k.loai_ky_thi = N'IELTS'
          AND (i.diem_muc_tieu < 0 OR i.diem_muc_tieu > 9
               OR i.diem_muc_tieu * 2 <> ROUND(i.diem_muc_tieu * 2, 0))
    )
        THROW 50016, N'Diem muc tieu IELTS phai tu 0 den 9, buoc 0.5.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.lop_hoc l ON l.id = i.lop_hoc_id
        JOIN dbo.khoa_hoc k ON k.id = l.khoa_hoc_id
        WHERE i.diem_muc_tieu IS NOT NULL AND k.loai_ky_thi = N'TOEIC'
          AND (i.diem_muc_tieu < 10 OR i.diem_muc_tieu > 990)
    )
        THROW 50017, N'Diem muc tieu TOEIC phai tu 10 den 990.', 1;
END
GO

/* ================================================================
   4. BAI HOC - TAI LIEU
   ================================================================ */
IF OBJECT_ID(N'dbo.bai_hoc', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.bai_hoc (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        lop_hoc_id    UNIQUEIDENTIFIER NULL REFERENCES dbo.lop_hoc(id) ON DELETE CASCADE,
        khoa_hoc_id   UNIQUEIDENTIFIER NULL REFERENCES dbo.khoa_hoc(id) ON DELETE CASCADE,
        tieu_de       NVARCHAR(200) NOT NULL,
        noi_dung      NVARCHAR(MAX) NULL,
        thu_tu        INT NOT NULL,
        loai_noi_dung NVARCHAR(20) NOT NULL DEFAULT N'van ban',
        trang_thai    NVARCHAR(20) NOT NULL DEFAULT N'nhap',
        ngay_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_bai_hoc_parent    CHECK (lop_hoc_id IS NOT NULL OR khoa_hoc_id IS NOT NULL),
        CONSTRAINT ck_bai_hoc_thu_tu    CHECK (thu_tu > 0),
        CONSTRAINT ck_bai_hoc_loai      CHECK (loai_noi_dung IN (N'video', N'tai lieu', N'van ban', N'lien ket')),
        CONSTRAINT ck_bai_hoc_trang_thai CHECK (trang_thai IN (N'nhap', N'da xuat ban'))
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_bai_hoc_lop' AND object_id = OBJECT_ID(N'dbo.bai_hoc'))
    CREATE INDEX idx_bai_hoc_lop  ON dbo.bai_hoc(lop_hoc_id);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_bai_hoc_khoa' AND object_id = OBJECT_ID(N'dbo.bai_hoc'))
    CREATE INDEX idx_bai_hoc_khoa ON dbo.bai_hoc(khoa_hoc_id);
GO

IF OBJECT_ID(N'dbo.tai_lieu', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.tai_lieu (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        bai_hoc_id    UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.bai_hoc(id) ON DELETE CASCADE,
        ten_file      NVARCHAR(255) NULL,
        duong_dan_tep NVARCHAR(500) NOT NULL,
        dung_luong_kb INT NOT NULL,
        nguoi_tai_id  UNIQUEIDENTIFIER NULL REFERENCES dbo.nguoi_dung(id),
        ngay_tai_len  DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_tai_lieu_dung_luong CHECK (dung_luong_kb > 0 AND dung_luong_kb <= 512000)
    );
END
GO

CREATE OR ALTER TRIGGER dbo.trg_bai_hoc_phan_quyen_xuat_ban
ON dbo.bai_hoc AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM inserted i WHERE i.trang_thai = N'da xuat ban'
          AND NOT EXISTS (
              SELECT 1 FROM dbo.khoa_hoc k
              WHERE k.trang_thai = N'da xuat ban'
                AND (
                    (i.khoa_hoc_id IS NOT NULL AND k.id = i.khoa_hoc_id)
                    OR
                    (i.lop_hoc_id IS NOT NULL AND EXISTS (
                        SELECT 1 FROM dbo.lop_hoc l WHERE l.id = i.lop_hoc_id AND l.khoa_hoc_id = k.id
                    ))
                )
          )
    )
        THROW 50020, N'Khong the xuat ban bai hoc khi khoa hoc chua xuat ban.', 1;

    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i
           WHERE (i.lop_hoc_id IS NOT NULL AND dbo.fn_CanManageClass(i.lop_hoc_id) = 0)
              OR (i.khoa_hoc_id IS NOT NULL AND dbo.fn_CanManageCourse(i.khoa_hoc_id) = 0)
       )
        THROW 50021, N'Khong co quyen quan ly bai hoc nay.', 1;
END
GO

/* [FIX-03] Doi sang AFTER INSERT, UPDATE; DELETE o Section 15 */
CREATE OR ALTER TRIGGER dbo.trg_tai_lieu_phan_quyen
ON dbo.tai_lieu AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i JOIN dbo.bai_hoc b ON b.id = i.bai_hoc_id
           WHERE (b.lop_hoc_id IS NOT NULL AND dbo.fn_CanManageClass(b.lop_hoc_id) = 0)
              OR (b.khoa_hoc_id IS NOT NULL AND dbo.fn_CanManageCourse(b.khoa_hoc_id) = 0)
       )
        THROW 50022, N'Khong co quyen quan ly tai lieu nay.', 1;
END
GO

/* ================================================================
   5. BAI KIEM TRA - CAU HOI - DAP AN - BAI LAM - KY NANG
   [FIX-01] Bo sung CHECK constraints
   [FIX-02] Them ngay_bat_dau, ngay_ket_thuc, ngay_cap_nhat
   [FIX-04] Giang vien duoc cap nhat diem_so
   ================================================================ */
IF OBJECT_ID(N'dbo.bai_kiem_tra', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.bai_kiem_tra (
        id               UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        bai_hoc_id       UNIQUEIDENTIFIER NULL REFERENCES dbo.bai_hoc(id) ON DELETE NO ACTION,
        lop_hoc_id       UNIQUEIDENTIFIER NULL REFERENCES dbo.lop_hoc(id) ON DELETE CASCADE,
        tieu_de          NVARCHAR(200) NOT NULL,
        loai_bai_thi     NVARCHAR(20) NOT NULL DEFAULT N'bai tap thuong',
        loai_ky_thi      NVARCHAR(20) NOT NULL DEFAULT N'khong ap dung',
        thoi_gian_phut   INT NOT NULL,
        diem_dat         DECIMAL(5,2) NOT NULL,
        so_lan_lam_toi_da INT NOT NULL DEFAULT 1,
        ngay_bat_dau     DATETIME2 NULL,
        ngay_ket_thuc    DATETIME2 NULL,
        ngay_tao         DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat    DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        /* [FIX-01] Day du CHECK constraints */
        CONSTRAINT ck_bkt_parent       CHECK (bai_hoc_id IS NOT NULL OR lop_hoc_id IS NOT NULL),
        CONSTRAINT ck_bkt_loai_bai_thi CHECK (loai_bai_thi IN (N'bai tap thuong', N'giua ky', N'cuoi ky')),
        CONSTRAINT ck_bkt_loai_ky_thi  CHECK (loai_ky_thi IN (N'TOEIC', N'IELTS', N'khong ap dung')),
        CONSTRAINT ck_bkt_thoi_gian    CHECK (thoi_gian_phut > 0),
        CONSTRAINT ck_bkt_diem_dat     CHECK (diem_dat >= 0 AND diem_dat <= 100),
        CONSTRAINT ck_bkt_so_lan       CHECK (so_lan_lam_toi_da > 0),
        CONSTRAINT ck_bkt_ngay         CHECK (ngay_bat_dau IS NULL OR ngay_ket_thuc IS NULL
                                               OR ngay_ket_thuc > ngay_bat_dau)
    );
END
GO

IF COL_LENGTH(N'dbo.bai_kiem_tra', N'ngay_bat_dau') IS NULL
    ALTER TABLE dbo.bai_kiem_tra ADD ngay_bat_dau DATETIME2 NULL;
GO
IF COL_LENGTH(N'dbo.bai_kiem_tra', N'ngay_ket_thuc') IS NULL
    ALTER TABLE dbo.bai_kiem_tra ADD ngay_ket_thuc DATETIME2 NULL;
GO
IF COL_LENGTH(N'dbo.bai_kiem_tra', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.bai_kiem_tra ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_bkt_ngay_cap_nhat DEFAULT SYSDATETIME();
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_bai_kiem_tra_lop' AND object_id = OBJECT_ID(N'dbo.bai_kiem_tra'))
    CREATE INDEX idx_bai_kiem_tra_lop ON dbo.bai_kiem_tra(lop_hoc_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_bai_kiem_tra_cap_nhat
ON dbo.bai_kiem_tra AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE bkt SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.bai_kiem_tra bkt JOIN inserted i ON i.id = bkt.id;
END
GO

IF OBJECT_ID(N'dbo.cau_hoi', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.cau_hoi (
        id              UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        bai_kiem_tra_id UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.bai_kiem_tra(id) ON DELETE CASCADE,
        ky_nang         NVARCHAR(20) NULL,
        noi_dung        NVARCHAR(MAX) NOT NULL,
        duong_dan_am_thanh NVARCHAR(255) NULL,
        loai_cau_hoi    NVARCHAR(30) NOT NULL,
        diem            DECIMAL(5,2) NOT NULL,
        CONSTRAINT ck_cau_hoi_skill CHECK (ky_nang IS NULL OR ky_nang IN (N'Nghe', N'Doc', N'Viet', N'Noi')),
        CONSTRAINT ck_cau_hoi_type  CHECK (loai_cau_hoi IN (N'mot dap an dung', N'nhieu dap an dung', N'tu luan')),
        CONSTRAINT ck_cau_hoi_diem  CHECK (diem > 0)
    );
END
GO

IF OBJECT_ID(N'dbo.dap_an', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.dap_an (
        id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        cau_hoi_id UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.cau_hoi(id) ON DELETE CASCADE,
        noi_dung   NVARCHAR(MAX) NOT NULL,
        ket_qua    NVARCHAR(10) NOT NULL DEFAULT N'sai',
        CONSTRAINT ck_dap_an_ket_qua CHECK (ket_qua IN (N'dung', N'sai'))
    );
END
GO

CREATE OR ALTER TRIGGER dbo.trg_dap_an_kiem_tra_mot_dap_an
ON dbo.dap_an AFTER INSERT, UPDATE, DELETE AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @c TABLE (id UNIQUEIDENTIFIER PRIMARY KEY);
    INSERT INTO @c(id)
    SELECT DISTINCT cau_hoi_id FROM inserted
    UNION
    SELECT DISTINCT cau_hoi_id FROM deleted;

    IF EXISTS (
        SELECT 1 FROM @c x JOIN dbo.cau_hoi q ON q.id = x.id
        WHERE q.loai_cau_hoi = N'mot dap an dung'
          AND (SELECT COUNT(*) FROM dbo.dap_an a
               WHERE a.cau_hoi_id = x.id AND a.ket_qua = N'dung') > 1
    )
        THROW 50030, N'Cau hoi mot dap an dung chi duoc co 1 dap an dung.', 1;
END
GO

IF OBJECT_ID(N'dbo.bai_lam', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.bai_lam (
        id              UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        bai_kiem_tra_id UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.bai_kiem_tra(id) ON DELETE CASCADE,
        hoc_vien_id     UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        diem_so         DECIMAL(5,2) NULL,
        lan_lam_thu     INT NOT NULL,
        ngay_nop        DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_bai_lam_lan CHECK (lan_lam_thu > 0),
        CONSTRAINT uq_bai_lam UNIQUE (bai_kiem_tra_id, hoc_vien_id, lan_lam_thu)
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_bai_lam_hoc_vien' AND object_id = OBJECT_ID(N'dbo.bai_lam'))
    CREATE INDEX idx_bai_lam_hoc_vien     ON dbo.bai_lam(hoc_vien_id);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_bai_lam_bai_kiem_tra' AND object_id = OBJECT_ID(N'dbo.bai_lam'))
    CREATE INDEX idx_bai_lam_bai_kiem_tra ON dbo.bai_lam(bai_kiem_tra_id);
GO

/*
   [FIX-04] Giang vien phu trach lop duoc phep cap nhat diem_so.
   Truoc day trigger block toan bo nguoi khong phai admin,
   gio them exception cho giang vien.
*/
CREATE OR ALTER TRIGGER dbo.trg_bai_lam_phan_quyen
ON dbo.bai_lam AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.bai_kiem_tra b ON b.id = i.bai_kiem_tra_id
        WHERE i.lan_lam_thu > b.so_lan_lam_toi_da
    )
        THROW 50031, N'Vuot qua so lan lam bai toi da.', 1;

    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i JOIN dbo.bai_kiem_tra b ON b.id = i.bai_kiem_tra_id
           WHERE i.hoc_vien_id <> dbo.fn_CurrentUserId()
             AND NOT (
                 /* [FIX-04] Giang vien phu trach lop duoc cham diem */
                 dbo.fn_IsTeacher() = 1
                 AND b.lop_hoc_id IS NOT NULL
                 AND dbo.fn_CanManageClass(b.lop_hoc_id) = 1
             )
       )
        THROW 50032, N'Hoc vien chi duoc tao/sua bai lam cua chinh minh; giang vien chi duoc cham diem lop phu trach.', 1;
END
GO

IF OBJECT_ID(N'dbo.ket_qua_ky_nang', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ket_qua_ky_nang (
        id                    UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        bai_lam_id            UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.bai_lam(id) ON DELETE CASCADE,
        ky_nang               NVARCHAR(20) NOT NULL,
        diem                  DECIMAL(5,2) NOT NULL,
        duong_dan_file_ghi_am NVARCHAR(255) NULL,
        nguoi_cham_id         UNIQUEIDENTIFIER NULL REFERENCES dbo.nguoi_dung(id),
        nhan_xet              NVARCHAR(MAX) NULL,
        ngay_cham             DATETIME2 NULL,
        CONSTRAINT ck_kqkn_skill CHECK (ky_nang IN (N'Nghe', N'Doc', N'Viet', N'Noi')),
        CONSTRAINT uq_kqkn UNIQUE (bai_lam_id, ky_nang)
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_kq_kn_bai_lam' AND object_id = OBJECT_ID(N'dbo.ket_qua_ky_nang'))
    CREATE INDEX idx_kq_kn_bai_lam ON dbo.ket_qua_ky_nang(bai_lam_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_ket_qua_ky_nang
ON dbo.ket_qua_ky_nang AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i
           WHERE i.nguoi_cham_id IS NOT NULL AND i.nguoi_cham_id <> dbo.fn_CurrentUserId()
       )
        THROW 50033, N'Khong duoc gia mao nguoi cham.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.bai_lam bl ON bl.id = i.bai_lam_id
        JOIN dbo.bai_kiem_tra b ON b.id = bl.bai_kiem_tra_id
        WHERE b.loai_ky_thi = N'IELTS'
          AND (i.diem < 0 OR i.diem > 9 OR i.diem * 2 <> ROUND(i.diem * 2, 0))
    )
        THROW 50034, N'Diem IELTS phai tu 0 den 9, buoc 0.5.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.bai_lam bl ON bl.id = i.bai_lam_id
        JOIN dbo.bai_kiem_tra b ON b.id = bl.bai_kiem_tra_id
        WHERE b.loai_ky_thi = N'TOEIC' AND i.ky_nang IN (N'Nghe', N'Doc')
          AND (i.diem < 5 OR i.diem > 495)
    )
        THROW 50035, N'Diem TOEIC Nghe/Doc phai tu 5 den 495.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.bai_lam bl ON bl.id = i.bai_lam_id
        JOIN dbo.bai_kiem_tra b ON b.id = bl.bai_kiem_tra_id
        WHERE b.loai_ky_thi = N'TOEIC' AND i.ky_nang IN (N'Noi', N'Viet')
          AND (i.diem < 0 OR i.diem > 200)
    )
        THROW 50036, N'Diem TOEIC Noi/Viet phai tu 0 den 200.', 1;
END
GO

/* ================================================================
   6. BAI TAP - BAI NOP
   [FIX-06] Them ngay_cap_nhat
   [FIX-03] Doi sang AFTER INSERT, UPDATE
   ================================================================ */
IF OBJECT_ID(N'dbo.bai_tap', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.bai_tap (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        lop_hoc_id    UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.lop_hoc(id) ON DELETE CASCADE,
        tieu_de       NVARCHAR(200) NOT NULL,
        mo_ta         NVARCHAR(MAX) NULL,
        han_nop       DATETIME2 NULL,
        nguoi_tao_id  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ngay_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME()
    );
END
GO

IF COL_LENGTH(N'dbo.bai_tap', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.bai_tap ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_bt_ngay_cap_nhat DEFAULT SYSDATETIME();
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_bai_tap_lop' AND object_id = OBJECT_ID(N'dbo.bai_tap'))
    CREATE INDEX idx_bai_tap_lop ON dbo.bai_tap(lop_hoc_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_bai_tap_cap_nhat
ON dbo.bai_tap AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE bt SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.bai_tap bt JOIN inserted i ON i.id = bt.id;
END
GO

/* [FIX-03] Doi sang AFTER INSERT, UPDATE */
CREATE OR ALTER TRIGGER dbo.trg_bai_tap_phan_quyen
ON dbo.bai_tap AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i
           WHERE dbo.fn_IsTeacher() = 0
              OR i.nguoi_tao_id <> dbo.fn_CurrentUserId()
              OR dbo.fn_CanManageClass(i.lop_hoc_id) = 0
       )
        THROW 50040, N'Chi giang vien phu trach hoac admin moi duoc quan ly bai tap.', 1;
END
GO

IF OBJECT_ID(N'dbo.bai_tap_nop', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.bai_tap_nop (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        bai_tap_id    UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.bai_tap(id) ON DELETE CASCADE,
        hoc_vien_id   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        duong_dan_file NVARCHAR(500) NULL,
        ngay_nop      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        diem          DECIMAL(5,2) NULL,
        nhan_xet      NVARCHAR(MAX) NULL,
        nguoi_cham_id UNIQUEIDENTIFIER NULL REFERENCES dbo.nguoi_dung(id),
        ngay_cham     DATETIME2 NULL,
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT uq_bai_tap_hoc_vien UNIQUE (bai_tap_id, hoc_vien_id),
        CONSTRAINT ck_bai_tap_diem CHECK (diem IS NULL OR (diem >= 0 AND diem <= 100))
    );
END
GO

IF COL_LENGTH(N'dbo.bai_tap_nop', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.bai_tap_nop ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_btn_ngay_cap_nhat DEFAULT SYSDATETIME();
GO

CREATE OR ALTER TRIGGER dbo.trg_bai_tap_nop_cap_nhat
ON dbo.bai_tap_nop AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE btn SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.bai_tap_nop btn JOIN inserted i ON i.id = btn.id;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_bai_tap_nop_phan_quyen
ON dbo.bai_tap_nop AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i JOIN dbo.bai_tap bt ON bt.id = i.bai_tap_id
           WHERE NOT (
               (dbo.fn_IsStudent() = 1 AND i.hoc_vien_id = dbo.fn_CurrentUserId())
               OR (dbo.fn_IsTeacher() = 1 AND dbo.fn_CanManageClass(bt.lop_hoc_id) = 1)
           )
       )
        THROW 50041, N'Khong co quyen nop/cham bai tap nay.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.bai_tap bt ON bt.id = i.bai_tap_id
        WHERE i.hoc_vien_id IS NOT NULL
          AND NOT EXISTS (
              SELECT 1 FROM dbo.ghi_danh gd
              WHERE gd.lop_hoc_id = bt.lop_hoc_id
                AND gd.hoc_vien_id = i.hoc_vien_id AND gd.trang_thai = N'dang hoc'
          )
    )
        THROW 50042, N'Hoc vien chua ghi danh lop nen khong duoc nop bai.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i WHERE i.nguoi_cham_id IS NOT NULL
          AND NOT EXISTS (
              SELECT 1 FROM dbo.nguoi_dung nd WHERE nd.id = i.nguoi_cham_id
                AND nd.vai_tro IN (N'giang vien', N'quan tri vien') AND nd.trang_thai = N'dang hoat dong'
          )
    )
        THROW 50043, N'Nguoi cham phai la giang vien hoac quan tri vien.', 1;
END
GO

/* ================================================================
   7. QUIZ
   [FIX-06] Them ngay_cap_nhat
   [FIX-03] Doi sang AFTER INSERT, UPDATE
   ================================================================ */
IF OBJECT_ID(N'dbo.quiz', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.quiz (
        id                UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        lop_hoc_id        UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.lop_hoc(id) ON DELETE CASCADE,
        tieu_de           NVARCHAR(200) NOT NULL,
        thoi_gian_lam_bai INT NOT NULL DEFAULT 15,
        so_lan_lam_toi_da INT NOT NULL DEFAULT 1,
        nguoi_tao_id      UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ngay_tao          DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat     DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_quiz_time    CHECK (thoi_gian_lam_bai > 0),
        CONSTRAINT ck_quiz_attempt CHECK (so_lan_lam_toi_da > 0)
    );
END
GO

IF COL_LENGTH(N'dbo.quiz', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.quiz ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_q_ngay_cap_nhat DEFAULT SYSDATETIME();
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_quiz_lop' AND object_id = OBJECT_ID(N'dbo.quiz'))
    CREATE INDEX idx_quiz_lop ON dbo.quiz(lop_hoc_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_quiz_cap_nhat
ON dbo.quiz AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE q SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.quiz q JOIN inserted i ON i.id = q.id;
END
GO

IF OBJECT_ID(N'dbo.cau_hoi_quiz', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.cau_hoi_quiz (
        id               UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        quiz_id          UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.quiz(id) ON DELETE CASCADE,
        noi_dung_cau_hoi NVARCHAR(MAX) NOT NULL,
        thu_tu           INT NOT NULL DEFAULT 0,
        CONSTRAINT ck_cau_hoi_quiz_order CHECK (thu_tu >= 0)
    );
END
GO

IF OBJECT_ID(N'dbo.dap_an_quiz', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.dap_an_quiz (
        id             UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        cau_hoi_id     UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.cau_hoi_quiz(id) ON DELETE CASCADE,
        noi_dung_dap_an NVARCHAR(500) NOT NULL,
        la_dap_an_dung BIT NOT NULL DEFAULT 0
    );
END
GO

/* [FIX-03] Doi sang AFTER INSERT, UPDATE */
CREATE OR ALTER TRIGGER dbo.trg_quiz_phan_quyen
ON dbo.quiz AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i
           WHERE dbo.fn_IsTeacher() = 0
              OR i.nguoi_tao_id <> dbo.fn_CurrentUserId()
              OR dbo.fn_CanManageClass(i.lop_hoc_id) = 0
       )
        THROW 50050, N'Chi giang vien phu trach hoac admin moi duoc quan ly quiz.', 1;
END
GO

IF OBJECT_ID(N'dbo.ket_qua_quiz', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ket_qua_quiz (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        quiz_id       UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.quiz(id) ON DELETE CASCADE,
        hoc_vien_id   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        diem          DECIMAL(5,2) NULL,
        lan_lam_thu   INT NOT NULL DEFAULT 1,
        ngay_nop      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_ket_qua_quiz_lan  CHECK (lan_lam_thu > 0),
        CONSTRAINT ck_ket_qua_quiz_diem CHECK (diem IS NULL OR (diem >= 0 AND diem <= 100)),
        CONSTRAINT uq_ket_qua_quiz      UNIQUE (quiz_id, hoc_vien_id, lan_lam_thu)
    );
END
GO

IF COL_LENGTH(N'dbo.ket_qua_quiz', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.ket_qua_quiz ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_kq_ngay_cap_nhat DEFAULT SYSDATETIME();
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_kq_quiz_hoc_vien' AND object_id = OBJECT_ID(N'dbo.ket_qua_quiz'))
    CREATE INDEX idx_kq_quiz_hoc_vien ON dbo.ket_qua_quiz(hoc_vien_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_ket_qua_quiz_cap_nhat
ON dbo.ket_qua_quiz AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE kq SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.ket_qua_quiz kq JOIN inserted i ON i.id = kq.id;
END
GO

IF OBJECT_ID(N'dbo.cau_tra_loi_quiz', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.cau_tra_loi_quiz (
        id                UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ket_qua_quiz_id   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.ket_qua_quiz(id) ON DELETE CASCADE,
        cau_hoi_id        UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.cau_hoi_quiz(id),
        dap_an_da_chon_id UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.dap_an_quiz(id),
        CONSTRAINT uq_ketqua_cauhoi UNIQUE (ket_qua_quiz_id, cau_hoi_id)
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_cau_tra_loi_kq' AND object_id = OBJECT_ID(N'dbo.cau_tra_loi_quiz'))
    CREATE INDEX idx_cau_tra_loi_kq ON dbo.cau_tra_loi_quiz(ket_qua_quiz_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_ket_qua_quiz_phan_quyen
ON dbo.ket_qua_quiz AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i
           WHERE i.hoc_vien_id <> dbo.fn_CurrentUserId() AND NOT (dbo.fn_IsTeacher() = 1)
       )
        THROW 50051, N'Hoc vien chi duoc tao ket qua quiz cua chinh minh.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.quiz q ON q.id = i.quiz_id
        WHERE i.lan_lam_thu > q.so_lan_lam_toi_da
    )
        THROW 50052, N'Vuot qua so lan lam quiz toi da.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.quiz q ON q.id = i.quiz_id
        WHERE NOT EXISTS (
            SELECT 1 FROM dbo.ghi_danh gd
            WHERE gd.lop_hoc_id = q.lop_hoc_id
              AND gd.hoc_vien_id = i.hoc_vien_id AND gd.trang_thai = N'dang hoc'
        )
    )
        THROW 50053, N'Hoc vien chua ghi danh lop.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_cau_tra_loi_quiz_kiem_tra
ON dbo.cau_tra_loi_quiz AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM inserted i
        JOIN dbo.dap_an_quiz da ON da.id = i.dap_an_da_chon_id
        JOIN dbo.cau_hoi_quiz qh ON qh.id = da.cau_hoi_id
        WHERE qh.id <> i.cau_hoi_id
    )
        THROW 50054, N'Dap an duoc chon khong thuoc cau hoi.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i
        JOIN dbo.ket_qua_quiz kq ON kq.id = i.ket_qua_quiz_id
        JOIN dbo.quiz q ON q.id = kq.quiz_id
        JOIN dbo.cau_hoi_quiz ch ON ch.id = i.cau_hoi_id
        WHERE ch.quiz_id <> q.id
    )
        THROW 50055, N'Cau hoi khong thuoc quiz cua ket qua.', 1;
END
GO

/* ================================================================
   8. LICH HOC - DIEM DANH
   [FIX-05] Sua NULL-safe kiem tra trung phong hoc
   [FIX-09] Them kiem tra ngay_hoc trong khoang lop hoc
   ================================================================ */
IF OBJECT_ID(N'dbo.lich_hoc', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.lich_hoc (
        id                UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        lop_hoc_id        UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.lop_hoc(id) ON DELETE CASCADE,
        giao_vien_id      UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ngay_hoc          DATE NOT NULL,
        gio_bat_dau       TIME(0) NOT NULL,
        gio_ket_thuc      TIME(0) NOT NULL,
        phong_hoc         NVARCHAR(100) NULL,
        duong_link_online NVARCHAR(500) NULL,
        CONSTRAINT ck_lich_hoc_gio      CHECK (gio_ket_thuc > gio_bat_dau),
        CONSTRAINT ck_lich_hoc_dia_diem CHECK (phong_hoc IS NOT NULL OR duong_link_online IS NOT NULL)
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_lich_hoc_lop_ngay' AND object_id = OBJECT_ID(N'dbo.lich_hoc'))
    CREATE INDEX idx_lich_hoc_lop_ngay ON dbo.lich_hoc(lop_hoc_id, ngay_hoc);
GO

CREATE OR ALTER TRIGGER dbo.trg_lich_hoc_phan_quyen_trung
ON dbo.lich_hoc AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;

    -- Phan quyen
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i
           WHERE i.giao_vien_id <> dbo.fn_CurrentUserId()
              OR dbo.fn_CanManageClass(i.lop_hoc_id) = 0
       )
        THROW 50060, N'Chi giang vien phu trach moi duoc tao lich hoc.', 1;

    -- [FIX-09] Kiem tra ngay_hoc trong khoang lop hoc
    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.lop_hoc l ON l.id = i.lop_hoc_id
        WHERE i.ngay_hoc < l.ngay_bat_dau OR i.ngay_hoc > l.ngay_ket_thuc
    )
        THROW 50066, N'Ngay hoc phai nam trong khoang [ngay_bat_dau, ngay_ket_thuc] cua lop.', 1;

    -- [FIX-05] Kiem tra trung phong hoc dung EXISTS (NULL-safe, dung voi phong vat ly)
    IF EXISTS (
        SELECT 1 FROM inserted i
        WHERE i.phong_hoc IS NOT NULL
          AND EXISTS (
              SELECT 1 FROM dbo.lich_hoc l
              WHERE l.ngay_hoc     = i.ngay_hoc
                AND l.id          <> i.id
                AND l.phong_hoc    = i.phong_hoc
                AND l.gio_bat_dau  < i.gio_ket_thuc
                AND l.gio_ket_thuc > i.gio_bat_dau
          )
    )
        THROW 50061, N'Phong hoc bi trung khung gio.', 1;

    -- Kiem tra trung lich giang vien
    IF EXISTS (
        SELECT 1 FROM inserted i
        WHERE EXISTS (
            SELECT 1 FROM dbo.lich_hoc l
            WHERE l.ngay_hoc      = i.ngay_hoc
              AND l.id            <> i.id
              AND l.giao_vien_id   = i.giao_vien_id
              AND l.gio_bat_dau   < i.gio_ket_thuc
              AND l.gio_ket_thuc  > i.gio_bat_dau
        )
    )
        THROW 50062, N'Giang vien bi trung khung gio.', 1;
END
GO

IF OBJECT_ID(N'dbo.diem_danh', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.diem_danh (
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        lich_hoc_id         UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.lich_hoc(id) ON DELETE CASCADE,
        hoc_vien_id         UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        trang_thai          NVARCHAR(20) NOT NULL,
        thoi_gian_diem_danh DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        nguoi_diem_danh_id  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        CONSTRAINT ck_diem_danh_trang_thai
            CHECK (trang_thai IN (N'co mat', N'vang mat', N'di tre', N'co phep')),
        CONSTRAINT uq_diem_danh UNIQUE (lich_hoc_id, hoc_vien_id)
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_diem_danh_lop' AND object_id = OBJECT_ID(N'dbo.diem_danh'))
    CREATE INDEX idx_diem_danh_lop ON dbo.diem_danh(lich_hoc_id, hoc_vien_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_diem_danh_kiem_tra
ON dbo.diem_danh AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.lich_hoc l ON l.id = i.lich_hoc_id
        WHERE l.ngay_hoc > CAST(SYSDATETIME() AS DATE)
    )
        THROW 50063, N'Khong the diem danh cho buoi hoc trong tuong lai.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.lich_hoc l ON l.id = i.lich_hoc_id
        WHERE NOT EXISTS (
            SELECT 1 FROM dbo.ghi_danh gd
            WHERE gd.lop_hoc_id = l.lop_hoc_id
              AND gd.hoc_vien_id = i.hoc_vien_id AND gd.trang_thai = N'dang hoc'
        )
    )
        THROW 50064, N'Hoc vien chua ghi danh lop.', 1;

    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i JOIN dbo.lich_hoc l ON l.id = i.lich_hoc_id
           WHERE i.nguoi_diem_danh_id <> dbo.fn_CurrentUserId()
              OR l.giao_vien_id <> dbo.fn_CurrentUserId()
       )
        THROW 50065, N'Chi giang vien phu trach moi duoc diem danh.', 1;
END
GO

/* ================================================================
   9. THONG BAO  [FIX-03]
   ================================================================ */
IF OBJECT_ID(N'dbo.thong_bao', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.thong_bao (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        nguoi_dung_id UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id) ON DELETE CASCADE,
        tieu_de       NVARCHAR(200) NOT NULL,
        noi_dung      NVARCHAR(MAX) NULL,
        da_doc        BIT NOT NULL DEFAULT 0,
        ngay_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME()
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_thong_bao_user' AND object_id = OBJECT_ID(N'dbo.thong_bao'))
    CREATE INDEX idx_thong_bao_user ON dbo.thong_bao(nguoi_dung_id);
GO

/* [FIX-03] Doi sang AFTER INSERT, UPDATE */
CREATE OR ALTER TRIGGER dbo.trg_thong_bao_phan_quyen
ON dbo.thong_bao AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM inserted i WHERE i.nguoi_dung_id <> dbo.fn_CurrentUserId())
        THROW 50070, N'Chi admin moi duoc gui thong bao cho nguoi khac.', 1;
END
GO

/* ================================================================
   10. HO TRO  [FIX-03] [FIX-06]
   ================================================================ */
IF OBJECT_ID(N'dbo.yeu_cau_ho_tro', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.yeu_cau_ho_tro (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        nguoi_dung_id UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        tieu_de       NVARCHAR(200) NOT NULL,
        danh_muc      NVARCHAR(20) NOT NULL DEFAULT N'khac',
        trang_thai    NVARCHAR(20) NOT NULL DEFAULT N'moi',
        do_uu_tien    NVARCHAR(20) NOT NULL DEFAULT N'trung binh',
        ngay_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_xu_ly_xong DATETIME2 NULL,
        CONSTRAINT ck_yc_danh_muc  CHECK (danh_muc IN (N'ky thuat', N'tai khoan', N'khoa hoc', N'khac')),
        CONSTRAINT ck_yc_trang_thai CHECK (trang_thai IN (N'moi', N'dang xu ly', N'da xu ly', N'da dong')),
        CONSTRAINT ck_yc_uu_tien   CHECK (do_uu_tien IN (N'thap', N'trung binh', N'cao')),
        CONSTRAINT ck_yc_ngay_xu_ly CHECK (
            (trang_thai IN (N'da xu ly', N'da dong') AND ngay_xu_ly_xong IS NOT NULL)
            OR (trang_thai NOT IN (N'da xu ly', N'da dong') AND ngay_xu_ly_xong IS NULL)
        )
    );
END
GO

IF COL_LENGTH(N'dbo.yeu_cau_ho_tro', N'ngay_cap_nhat') IS NULL
    ALTER TABLE dbo.yeu_cau_ho_tro ADD ngay_cap_nhat DATETIME2 NOT NULL CONSTRAINT df_yc_ngay_cap_nhat DEFAULT SYSDATETIME();
GO
IF COL_LENGTH(N'dbo.yeu_cau_ho_tro', N'ngay_xu_ly_xong') IS NULL
    ALTER TABLE dbo.yeu_cau_ho_tro ADD ngay_xu_ly_xong DATETIME2 NULL;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'idx_yeu_cau_user' AND object_id = OBJECT_ID(N'dbo.yeu_cau_ho_tro'))
    CREATE INDEX idx_yeu_cau_user ON dbo.yeu_cau_ho_tro(nguoi_dung_id);
GO

CREATE OR ALTER TRIGGER dbo.trg_yeu_cau_ho_tro_cap_nhat
ON dbo.yeu_cau_ho_tro AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE yc SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.yeu_cau_ho_tro yc JOIN inserted i ON i.id = yc.id;
END
GO

IF OBJECT_ID(N'dbo.phan_hoi_ho_tro', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.phan_hoi_ho_tro (
        id           UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        yeu_cau_id   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.yeu_cau_ho_tro(id) ON DELETE CASCADE,
        nguoi_gui_id UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        noi_dung     NVARCHAR(MAX) NOT NULL,
        ngay_gui     DATETIME2 NOT NULL DEFAULT SYSDATETIME()
    );
END
GO

/* [FIX-03] Doi sang AFTER INSERT, UPDATE */
CREATE OR ALTER TRIGGER dbo.trg_yeu_cau_ho_tro_phan_quyen
ON dbo.yeu_cau_ho_tro AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM inserted i WHERE i.nguoi_dung_id <> dbo.fn_CurrentUserId())
        THROW 50080, N'Chi admin moi duoc quan ly yeu cau cua nguoi khac.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_phan_hoi_kiem_tra
ON dbo.phan_hoi_ho_tro AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.yeu_cau_ho_tro yc ON yc.id = i.yeu_cau_id
        WHERE yc.trang_thai = N'da dong'
    )
        THROW 50081, N'Khong the phan hoi yeu cau da dong.', 1;

    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM inserted i WHERE i.nguoi_gui_id <> dbo.fn_CurrentUserId())
        THROW 50082, N'Nguoi gui phan hoi khong hop le.', 1;
END
GO

/* ================================================================
   11. BAO CAO  [FIX-03]
   ================================================================ */
IF OBJECT_ID(N'dbo.bao_cao', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.bao_cao (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        loai_bao_cao  NVARCHAR(20) NOT NULL,
        nguoi_tao_id  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        bo_loc        NVARCHAR(MAX) NULL,
        duong_dan_tep NVARCHAR(255) NULL,
        ngay_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_het_han  DATETIME2 NOT NULL DEFAULT DATEADD(DAY,30,SYSDATETIME()),
        CONSTRAINT ck_bao_cao_loai CHECK (loai_bao_cao IN (N'nguoi dung', N'khoa hoc', N'diem danh', N'doanh thu')),
        CONSTRAINT ck_bao_cao_json CHECK (bo_loc IS NULL OR ISJSON(bo_loc) = 1)
    );
END
GO

/* [FIX-03] Doi sang AFTER INSERT, UPDATE */
CREATE OR ALTER TRIGGER dbo.trg_bao_cao_phan_quyen
ON dbo.bao_cao AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM inserted i
           WHERE i.nguoi_tao_id <> dbo.fn_CurrentUserId() OR dbo.fn_IsTeacher() = 0
       )
        THROW 50090, N'Chi giang vien hoac admin moi duoc tao quan ly bao cao.', 1;
END
GO

/* ================================================================
   12. VIEW
   ================================================================ */
CREATE OR ALTER VIEW dbo.vw_nguoi_dung_tong_quan AS
SELECT
    nd.id, nd.ho_ten, nd.email, nd.vai_tro, nd.trang_thai, nd.ngay_tao,
    COUNT(DISTINCT gd.lop_hoc_id) AS so_lop_dang_hoc
FROM dbo.nguoi_dung nd
LEFT JOIN dbo.ghi_danh gd ON gd.hoc_vien_id = nd.id
GROUP BY nd.id, nd.ho_ten, nd.email, nd.vai_tro, nd.trang_thai, nd.ngay_tao;
GO

CREATE OR ALTER VIEW dbo.vw_lop_hoc_tong_quan AS
SELECT
    l.id AS lop_hoc_id, l.ten_lop,
    k.id AS khoa_hoc_id, k.ten_khoa_hoc,
    gv.id AS giao_vien_id, gv.ho_ten AS ten_giao_vien,
    l.si_so_toi_da,
    SUM(CASE WHEN gd.trang_thai = N'dang hoc' THEN 1 ELSE 0 END) AS si_so_hien_tai,
    l.trang_thai, l.ngay_bat_dau, l.ngay_ket_thuc
FROM dbo.lop_hoc l
JOIN dbo.khoa_hoc k ON k.id = l.khoa_hoc_id
JOIN dbo.nguoi_dung gv ON gv.id = l.giao_vien_id
LEFT JOIN dbo.ghi_danh gd ON gd.lop_hoc_id = l.id
GROUP BY l.id,l.ten_lop,k.id,k.ten_khoa_hoc,gv.id,gv.ho_ten,
         l.si_so_toi_da,l.trang_thai,l.ngay_bat_dau,l.ngay_ket_thuc;
GO

/* ================================================================
   13. DU LIEU DEMO
   ================================================================ */
IF NOT EXISTS (SELECT 1 FROM dbo.nguoi_dung WHERE email=N'admin@demo.local')
    INSERT dbo.nguoi_dung(id,ho_ten,email,mat_khau_hash,vai_tro)
    VALUES(NEWID(),N'Administrator',N'admin@demo.local',
           N'e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7',N'quan tri vien');
GO
IF NOT EXISTS (SELECT 1 FROM dbo.nguoi_dung WHERE email=N'teacher@demo.local')
    INSERT dbo.nguoi_dung(id,ho_ten,email,mat_khau_hash,vai_tro)
    VALUES(NEWID(),N'Giang Vien Demo',N'teacher@demo.local',
           N'd041c3d3ca4ed64c5b54c5d807bd9a0bd2d6ae3609ecd2d06ac383bd449360e1',N'giang vien');
GO
IF NOT EXISTS (SELECT 1 FROM dbo.nguoi_dung WHERE email=N'student@demo.local')
    INSERT dbo.nguoi_dung(id,ho_ten,email,mat_khau_hash,vai_tro)
    VALUES(NEWID(),N'Hoc Vien Demo',N'student@demo.local',
           N'b2a1f4fd0a460606b34c8913e2981dac8d2e283d778aba586c416ee2629bfa54',N'hoc vien');
GO

/* ================================================================
   14. TRIGGER CHAN QUYEN DELETE (dung bang 'deleted')
   ================================================================ */
CREATE OR ALTER TRIGGER dbo.trg_khoa_hoc_phan_quyen_delete ON dbo.khoa_hoc AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM deleted d WHERE d.nguoi_tao_id <> dbo.fn_CurrentUserId())
        THROW 50100, N'Chi admin hoac nguoi tao khoa hoc moi duoc xoa khoa hoc.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_lop_hoc_phan_quyen_delete ON dbo.lop_hoc AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM deleted d WHERE d.giao_vien_id <> dbo.fn_CurrentUserId())
        THROW 50101, N'Chi admin hoac giang vien phu trach moi duoc xoa lop.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_bai_hoc_phan_quyen_delete ON dbo.bai_hoc AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM deleted d
           WHERE (d.lop_hoc_id IS NOT NULL AND dbo.fn_CanManageClass(d.lop_hoc_id) = 0)
              OR (d.khoa_hoc_id IS NOT NULL AND dbo.fn_CanManageCourse(d.khoa_hoc_id) = 0)
       )
        THROW 50102, N'Khong co quyen xoa bai hoc.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_tai_lieu_phan_quyen_delete ON dbo.tai_lieu AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM deleted d JOIN dbo.bai_hoc b ON b.id = d.bai_hoc_id
           WHERE (b.lop_hoc_id IS NOT NULL AND dbo.fn_CanManageClass(b.lop_hoc_id) = 0)
              OR (b.khoa_hoc_id IS NOT NULL AND dbo.fn_CanManageCourse(b.khoa_hoc_id) = 0)
       )
        THROW 50103, N'Khong co quyen xoa tai lieu.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_bai_tap_phan_quyen_delete ON dbo.bai_tap AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM deleted d WHERE dbo.fn_CanManageClass(d.lop_hoc_id) = 0)
        THROW 50104, N'Khong co quyen xoa bai tap.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_bai_tap_nop_phan_quyen_delete ON dbo.bai_tap_nop AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM deleted d JOIN dbo.bai_tap bt ON bt.id = d.bai_tap_id
           WHERE NOT (
               (dbo.fn_IsStudent() = 1 AND d.hoc_vien_id = dbo.fn_CurrentUserId())
               OR (dbo.fn_IsTeacher() = 1 AND dbo.fn_CanManageClass(bt.lop_hoc_id) = 1)
           )
       )
        THROW 50105, N'Khong co quyen xoa bai nop.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_quiz_phan_quyen_delete ON dbo.quiz AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM deleted d WHERE dbo.fn_CanManageClass(d.lop_hoc_id) = 0)
        THROW 50106, N'Khong co quyen xoa quiz.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_ket_qua_quiz_phan_quyen_delete ON dbo.ket_qua_quiz AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM deleted d
           WHERE d.hoc_vien_id <> dbo.fn_CurrentUserId() AND dbo.fn_IsTeacher() = 0
       )
        THROW 50107, N'Khong co quyen xoa ket qua quiz.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_lich_hoc_phan_quyen_delete ON dbo.lich_hoc AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM deleted d WHERE d.giao_vien_id <> dbo.fn_CurrentUserId())
        THROW 50108, N'Khong co quyen xoa lich hoc.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_diem_danh_phan_quyen_delete ON dbo.diem_danh AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM deleted d JOIN dbo.lich_hoc l ON l.id = d.lich_hoc_id
           WHERE l.giao_vien_id <> dbo.fn_CurrentUserId()
       )
        THROW 50109, N'Khong co quyen xoa diem danh.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_thong_bao_phan_quyen_delete ON dbo.thong_bao AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM deleted d WHERE d.nguoi_dung_id <> dbo.fn_CurrentUserId())
        THROW 50110, N'Chi duoc xoa thong bao cua chinh minh.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_yeu_cau_ho_tro_phan_quyen_delete ON dbo.yeu_cau_ho_tro AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM deleted d WHERE d.nguoi_dung_id <> dbo.fn_CurrentUserId())
        THROW 50111, N'Chi duoc xoa yeu cau ho tro cua chinh minh.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_bao_cao_phan_quyen_delete ON dbo.bao_cao AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (
           SELECT 1 FROM deleted d
           WHERE d.nguoi_tao_id <> dbo.fn_CurrentUserId() OR dbo.fn_IsTeacher() = 0
       )
        THROW 50112, N'Khong co quyen xoa bao cao.', 1;
END
GO

/* ================================================================
   15. MO RONG LMS: NOI DUNG KHOA HOC + THUONG MAI
   ================================================================ */

IF COL_LENGTH(N'dbo.khoa_hoc',N'anh_dai_dien')    IS NULL ALTER TABLE dbo.khoa_hoc ADD anh_dai_dien    NVARCHAR(500) NULL;
IF COL_LENGTH(N'dbo.khoa_hoc',N'trinh_do_dau_vao') IS NULL ALTER TABLE dbo.khoa_hoc ADD trinh_do_dau_vao NVARCHAR(100) NULL;
IF COL_LENGTH(N'dbo.khoa_hoc',N'diem_muc_tieu')    IS NULL ALTER TABLE dbo.khoa_hoc ADD diem_muc_tieu    DECIMAL(5,2) NULL;
IF COL_LENGTH(N'dbo.khoa_hoc',N'hinh_thuc')        IS NULL ALTER TABLE dbo.khoa_hoc ADD hinh_thuc        NVARCHAR(20) NOT NULL CONSTRAINT df_khoa_hoc_hinh_thuc DEFAULT N'tu hoc';
IF COL_LENGTH(N'dbo.khoa_hoc',N'thoi_luong_gio')   IS NULL ALTER TABLE dbo.khoa_hoc ADD thoi_luong_gio   DECIMAL(7,2) NULL;
IF COL_LENGTH(N'dbo.khoa_hoc',N'so_ngay_truy_cap') IS NULL ALTER TABLE dbo.khoa_hoc ADD so_ngay_truy_cap INT NULL;
IF COL_LENGTH(N'dbo.khoa_hoc',N'hien_thi')         IS NULL ALTER TABLE dbo.khoa_hoc ADD hien_thi         BIT NOT NULL CONSTRAINT df_khoa_hoc_hien_thi DEFAULT 0;
IF COL_LENGTH(N'dbo.khoa_hoc',N'trang_thai_duyet') IS NULL ALTER TABLE dbo.khoa_hoc ADD trang_thai_duyet NVARCHAR(20) NOT NULL CONSTRAINT df_khoa_hoc_trang_thai_duyet DEFAULT N'cho duyet';
GO

/* [FIX-07] Bat buoc co gia khi hien_thi = 1 */
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints
               WHERE name=N'ck_khoa_hoc_hien_thi_gia'
                 AND parent_object_id=OBJECT_ID(N'dbo.khoa_hoc'))
    ALTER TABLE dbo.khoa_hoc ADD CONSTRAINT ck_khoa_hoc_hien_thi_gia
        CHECK (hien_thi = 0 OR gia IS NOT NULL);
GO

/* Chuong khoa hoc */
IF OBJECT_ID(N'dbo.chuong_khoa_hoc',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.chuong_khoa_hoc (
        ma_chuong    UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_khoa_hoc  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.khoa_hoc(id) ON DELETE CASCADE,
        ten_chuong   NVARCHAR(200) NOT NULL,
        mo_ta        NVARCHAR(MAX) NULL,
        thu_tu       INT NOT NULL DEFAULT 1,
        ngay_tao     DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_chuong_thu_tu CHECK (thu_tu > 0)
    );
END
GO

CREATE OR ALTER TRIGGER dbo.trg_chuong_khoa_hoc_cap_nhat
ON dbo.chuong_khoa_hoc AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE ckh SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.chuong_khoa_hoc ckh JOIN inserted i ON i.ma_chuong = ckh.ma_chuong;
END
GO

/* Noi dung trong chuong */
IF OBJECT_ID(N'dbo.noi_dung_khoa_hoc',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.noi_dung_khoa_hoc (
        ma_noi_dung      UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_chuong        UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.chuong_khoa_hoc(ma_chuong) ON DELETE CASCADE,
        tieu_de          NVARCHAR(250) NOT NULL,
        loai_noi_dung    NVARCHAR(30) NOT NULL,
        noi_dung         NVARCHAR(MAX) NULL,
        duong_dan_video  NVARCHAR(1000) NULL,
        tai_lieu_dinh_kem NVARCHAR(1000) NULL,
        thoi_luong_phut  INT NULL,
        thu_tu           INT NOT NULL DEFAULT 1,
        trang_thai_duyet NVARCHAR(20) NOT NULL DEFAULT N'cho duyet',
        ly_do_tu_choi    NVARCHAR(500) NULL,
        ma_admin_duyet   UNIQUEIDENTIFIER NULL REFERENCES dbo.nguoi_dung(id),
        ngay_duyet       DATETIME2 NULL,
        ngay_tao         DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_noi_dung_loai        CHECK (loai_noi_dung IN (N'bai doc',N'video',N'tai lieu',N'am thanh',N'bai tap')),
        CONSTRAINT ck_noi_dung_trang_thai  CHECK (trang_thai_duyet IN (N'cho duyet',N'da duyet',N'tu choi')),
        CONSTRAINT ck_noi_dung_thoi_luong  CHECK (thoi_luong_phut IS NULL OR thoi_luong_phut >= 0),
        CONSTRAINT ck_noi_dung_thu_tu      CHECK (thu_tu > 0)
    );
END
GO

/* Ma giam gia */
IF OBJECT_ID(N'dbo.ma_giam_gia',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ma_giam_gia (
        ma_giam_gia     UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_code         NVARCHAR(50) NOT NULL UNIQUE,
        loai_giam       NVARCHAR(20) NOT NULL,
        gia_tri_giam    DECIMAL(12,2) NOT NULL,
        ngay_bat_dau    DATETIME2 NOT NULL,
        ngay_ket_thuc   DATETIME2 NOT NULL,
        so_luong_toi_da INT NULL,
        so_luot_da_dung INT NOT NULL DEFAULT 0,
        ma_khoa_hoc     UNIQUEIDENTIFIER NULL REFERENCES dbo.khoa_hoc(id),
        kich_hoat       BIT NOT NULL DEFAULT 1,
        ma_admin_tao    UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ngay_tao        DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_giam_gia_loai      CHECK (loai_giam IN (N'phan tram',N'tien mat')),
        CONSTRAINT ck_giam_gia_gia_tri   CHECK (gia_tri_giam > 0),
        CONSTRAINT ck_giam_gia_ngay      CHECK (ngay_ket_thuc > ngay_bat_dau),
        CONSTRAINT ck_giam_gia_so_luong  CHECK ((so_luong_toi_da IS NULL OR so_luong_toi_da > 0) AND so_luot_da_dung >= 0),
        CONSTRAINT ck_giam_gia_phan_tram CHECK (loai_giam <> N'phan tram' OR gia_tri_giam <= 100)
    );
END
GO

/* Cong thanh toan */
IF OBJECT_ID(N'dbo.cong_thanh_toan',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.cong_thanh_toan (
        ma_cong       UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ten_cong      NVARCHAR(100) NOT NULL UNIQUE,
        phi_giao_dich DECIMAL(7,4) NOT NULL DEFAULT 0,
        kich_hoat     BIT NOT NULL DEFAULT 1,
        ngay_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_cong_phi CHECK (phi_giao_dich >= 0 AND phi_giao_dich <= 100)
    );
END
GO

/* Don hang */
IF OBJECT_ID(N'dbo.don_hang',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.don_hang (
        ma_don_hang     UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_hoc_vien     UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ma_giam_gia     UNIQUEIDENTIFIER NULL REFERENCES dbo.ma_giam_gia(ma_giam_gia),
        tong_tien       DECIMAL(12,2) NOT NULL,
        so_tien_giam    DECIMAL(12,2) NOT NULL DEFAULT 0,
        so_tien_phai_tra DECIMAL(12,2) NOT NULL,
        trang_thai      NVARCHAR(20) NOT NULL DEFAULT N'cho thanh toan',
        ngay_tao        DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat   DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_don_hang_tien CHECK
            (tong_tien >= 0 AND so_tien_giam >= 0 AND so_tien_phai_tra >= 0
             AND so_tien_giam <= tong_tien AND so_tien_phai_tra = tong_tien - so_tien_giam),
        CONSTRAINT ck_don_hang_trang_thai CHECK (trang_thai IN
            (N'cho thanh toan',N'da thanh toan',N'that bai',N'da huy',
             N'hoan tien mot phan',N'da hoan tien'))
    );
END
GO

/* Chi tiet don hang */
IF OBJECT_ID(N'dbo.chi_tiet_don_hang',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.chi_tiet_don_hang (
        ma_chi_tiet UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_don_hang UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.don_hang(ma_don_hang) ON DELETE CASCADE,
        ma_khoa_hoc UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.khoa_hoc(id),
        don_gia     DECIMAL(12,2) NOT NULL,
        CONSTRAINT uq_ctdh_don_khoa UNIQUE (ma_don_hang, ma_khoa_hoc),
        CONSTRAINT ck_ctdh_don_gia  CHECK (don_gia >= 0)
    );
END
GO

/* Thanh toan */
IF OBJECT_ID(N'dbo.thanh_toan',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.thanh_toan (
        ma_thanh_toan      UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_don_hang        UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.don_hang(ma_don_hang),
        ma_cong            UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.cong_thanh_toan(ma_cong),
        so_tien            DECIMAL(12,2) NOT NULL,
        ma_giao_dich_cong  NVARCHAR(200) NULL,
        trang_thai         NVARCHAR(20) NOT NULL DEFAULT N'cho xu ly',
        thoi_gian_tao      DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ma_admin_xac_nhan  UNIQUEIDENTIFIER NULL REFERENCES dbo.nguoi_dung(id),
        thoi_gian_xac_nhan DATETIME2 NULL,
        CONSTRAINT ck_thanh_toan_so_tien   CHECK (so_tien > 0),
        CONSTRAINT ck_thanh_toan_trang_thai CHECK (trang_thai IN (N'cho xu ly',N'thanh cong',N'that bai',N'huy'))
    );
END
GO

/* Yeu cau hoan tien */
IF OBJECT_ID(N'dbo.yeu_cau_hoan_tien',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.yeu_cau_hoan_tien (
        ma_yeu_cau     UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_thanh_toan  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.thanh_toan(ma_thanh_toan),
        ma_hoc_vien    UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ly_do          NVARCHAR(1000) NOT NULL,
        so_tien_hoan   DECIMAL(12,2) NOT NULL,
        trang_thai     NVARCHAR(20) NOT NULL DEFAULT N'cho xu ly',
        ma_admin_xu_ly UNIQUEIDENTIFIER NULL REFERENCES dbo.nguoi_dung(id),
        ngay_yeu_cau   DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_xu_ly     DATETIME2 NULL,
        CONSTRAINT ck_hoan_tien_so_tien   CHECK (so_tien_hoan > 0),
        CONSTRAINT ck_hoan_tien_trang_thai CHECK (trang_thai IN (N'cho xu ly',N'da chap nhan',N'tu choi',N'da hoan tien'))
    );
END
GO

/* Hoa don */
IF OBJECT_ID(N'dbo.hoa_don',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.hoa_don (
        ma_hoa_don    UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        so_hoa_don    NVARCHAR(50) NOT NULL UNIQUE,
        ma_don_hang   UNIQUEIDENTIFIER NOT NULL UNIQUE REFERENCES dbo.don_hang(ma_don_hang),
        ngay_xuat     DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ma_admin_xuat UNIQUEIDENTIFIER NULL REFERENCES dbo.nguoi_dung(id)
    );
END
GO

/* Dang ky khoa hoc */
IF OBJECT_ID(N'dbo.dang_ky_khoa_hoc',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.dang_ky_khoa_hoc (
        ma_dang_ky   UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_hoc_vien  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        ma_khoa_hoc  UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.khoa_hoc(id),
        ma_don_hang  UNIQUEIDENTIFIER NULL REFERENCES dbo.don_hang(ma_don_hang),
        ngay_bat_dau DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_het_han DATETIME2 NULL,
        trang_thai   NVARCHAR(20) NOT NULL DEFAULT N'dang hoc',
        CONSTRAINT ck_dkkh_trang_thai    CHECK (trang_thai IN (N'dang hoc',N'het han',N'da huy',N'hoan thanh')),
        CONSTRAINT ck_dkkh_ngay          CHECK (ngay_het_han IS NULL OR ngay_het_han > ngay_bat_dau)
    );
END
GO

/* Cho phep dang ky lai khi het han/huy: dung Filtered Unique Index thay vi Hard Constraint */
IF EXISTS (
    SELECT 1 FROM sys.key_constraints 
    WHERE name = N'uq_dkkh_hoc_vien_khoa' AND parent_object_id = OBJECT_ID(N'dbo.dang_ky_khoa_hoc')
)
BEGIN
    ALTER TABLE dbo.dang_ky_khoa_hoc DROP CONSTRAINT uq_dkkh_hoc_vien_khoa;
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes 
    WHERE name = N'uq_dkkh_hoc_vien_active' AND object_id = OBJECT_ID(N'dbo.dang_ky_khoa_hoc')
)
BEGIN
    CREATE UNIQUE INDEX uq_dkkh_hoc_vien_active
    ON dbo.dang_ky_khoa_hoc(ma_hoc_vien, ma_khoa_hoc)
    WHERE trang_thai = N'dang hoc';
END
GO

/* Index thuong mai */
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_don_hang_hoc_vien'     AND object_id=OBJECT_ID(N'dbo.don_hang'))
    CREATE INDEX idx_don_hang_hoc_vien     ON dbo.don_hang(ma_hoc_vien, ngay_tao DESC);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_don_hang_trang_thai'   AND object_id=OBJECT_ID(N'dbo.don_hang'))
    CREATE INDEX idx_don_hang_trang_thai   ON dbo.don_hang(trang_thai, ngay_tao DESC);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_thanh_toan_don_hang'   AND object_id=OBJECT_ID(N'dbo.thanh_toan'))
    CREATE INDEX idx_thanh_toan_don_hang   ON dbo.thanh_toan(ma_don_hang, thoi_gian_tao DESC);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_chuong_khoa_hoc'       AND object_id=OBJECT_ID(N'dbo.chuong_khoa_hoc'))
    CREATE INDEX idx_chuong_khoa_hoc       ON dbo.chuong_khoa_hoc(ma_khoa_hoc, thu_tu);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_noi_dung_chuong'       AND object_id=OBJECT_ID(N'dbo.noi_dung_khoa_hoc'))
    CREATE INDEX idx_noi_dung_chuong       ON dbo.noi_dung_khoa_hoc(ma_chuong, thu_tu);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_noi_dung_trang_thai'   AND object_id=OBJECT_ID(N'dbo.noi_dung_khoa_hoc'))
    CREATE INDEX idx_noi_dung_trang_thai   ON dbo.noi_dung_khoa_hoc(trang_thai_duyet);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_dang_ky_khoa_hoc'      AND object_id=OBJECT_ID(N'dbo.dang_ky_khoa_hoc'))
    CREATE INDEX idx_dang_ky_khoa_hoc      ON dbo.dang_ky_khoa_hoc(ma_khoa_hoc, trang_thai);
GO

/* View khoa hoc cong khai */
CREATE OR ALTER VIEW dbo.vw_khoa_hoc_cong_khai AS
SELECT
    kh.id AS khoa_hoc_id, kh.ten_khoa_hoc, kh.mo_ta, kh.anh_dai_dien,
    kh.trinh_do, kh.trinh_do_dau_vao, kh.diem_muc_tieu, kh.loai_ky_thi,
    kh.hinh_thuc, kh.thoi_luong_gio, kh.so_ngay_truy_cap, kh.gia, kh.ngay_tao,
    dm.ten_danh_muc
FROM dbo.khoa_hoc kh JOIN dbo.danh_muc_khoa_hoc dm ON dm.id = kh.danh_muc_id
WHERE kh.trang_thai = N'da xuat ban' AND kh.hien_thi = 1
  AND kh.trang_thai_duyet = N'da duyet';
GO

/* ================================================================
   16. BANG MOI BO SUNG  [FIX-11]
   ================================================================ */

/* Theo doi tien do hoc */
IF OBJECT_ID(N'dbo.tien_do_hoc',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.tien_do_hoc (
        ma_dang_ky    UNIQUEIDENTIFIER NOT NULL,
        ma_noi_dung   UNIQUEIDENTIFIER NOT NULL,
        da_hoan_thanh BIT NOT NULL DEFAULT 0,
        thoi_gian_xem INT NULL,
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT pk_tien_do_hoc   PRIMARY KEY (ma_dang_ky, ma_noi_dung),
        CONSTRAINT fk_tdh_dang_ky   FOREIGN KEY (ma_dang_ky) REFERENCES dbo.dang_ky_khoa_hoc(ma_dang_ky) ON DELETE CASCADE,
        CONSTRAINT fk_tdh_noi_dung  FOREIGN KEY (ma_noi_dung) REFERENCES dbo.noi_dung_khoa_hoc(ma_noi_dung),
        CONSTRAINT ck_tdh_thoi_gian CHECK (thoi_gian_xem IS NULL OR thoi_gian_xem >= 0)
    );
END
GO

CREATE OR ALTER TRIGGER dbo.trg_tien_do_hoc_cap_nhat
ON dbo.tien_do_hoc AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE tdh SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.tien_do_hoc tdh
    JOIN inserted i ON i.ma_dang_ky = tdh.ma_dang_ky AND i.ma_noi_dung = tdh.ma_noi_dung;
END
GO

/* Chung chi */
IF OBJECT_ID(N'dbo.chung_chi',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.chung_chi (
        id           UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_dang_ky   UNIQUEIDENTIFIER NOT NULL UNIQUE REFERENCES dbo.dang_ky_khoa_hoc(ma_dang_ky),
        so_chung_chi NVARCHAR(50) NOT NULL UNIQUE,
        ngay_cap     DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_het_han DATETIME2 NULL,
        trang_thai   NVARCHAR(20) NOT NULL DEFAULT N'hop le',
        CONSTRAINT ck_cc_trang_thai CHECK (trang_thai IN (N'hop le',N'het han',N'bi thu hoi')),
        CONSTRAINT ck_cc_ngay       CHECK (ngay_het_han IS NULL OR ngay_het_han > ngay_cap)
    );
END
GO

/* Danh gia khoa hoc */
IF OBJECT_ID(N'dbo.danh_gia_khoa_hoc',N'U') IS NULL
BEGIN
    CREATE TABLE dbo.danh_gia_khoa_hoc (
        id            UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        ma_dang_ky    UNIQUEIDENTIFIER NOT NULL UNIQUE REFERENCES dbo.dang_ky_khoa_hoc(ma_dang_ky),
        ma_khoa_hoc   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.khoa_hoc(id),
        ma_hoc_vien   UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.nguoi_dung(id),
        so_sao        TINYINT NOT NULL,
        nhan_xet      NVARCHAR(MAX) NULL,
        ngay_danh_gia DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ngay_cap_nhat DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT ck_dg_so_sao CHECK (so_sao BETWEEN 1 AND 5)
    );
END
GO

CREATE OR ALTER TRIGGER dbo.trg_danh_gia_kiem_tra
ON dbo.danh_gia_khoa_hoc AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF dbo.fn_CurrentUserId() IS NOT NULL AND dbo.fn_IsAdmin() = 0
       AND EXISTS (SELECT 1 FROM inserted i WHERE i.ma_hoc_vien <> dbo.fn_CurrentUserId())
        THROW 50130, N'Hoc vien chi duoc danh gia khoa hoc cua chinh minh.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.dang_ky_khoa_hoc dk ON dk.ma_dang_ky = i.ma_dang_ky
        WHERE dk.trang_thai <> N'hoan thanh'
    )
        THROW 50131, N'Chi duoc danh gia sau khi hoan thanh khoa hoc.', 1;

    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.dang_ky_khoa_hoc dk ON dk.ma_dang_ky = i.ma_dang_ky
        WHERE dk.ma_hoc_vien <> i.ma_hoc_vien OR dk.ma_khoa_hoc <> i.ma_khoa_hoc
    )
        THROW 50132, N'Thong tin hoc vien hoac khoa hoc khong khop voi dang ky.', 1;
END
GO

CREATE OR ALTER TRIGGER dbo.trg_danh_gia_cap_nhat
ON dbo.danh_gia_khoa_hoc AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dg SET ngay_cap_nhat = SYSDATETIME()
    FROM dbo.danh_gia_khoa_hoc dg JOIN inserted i ON i.id = dg.id;
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_tien_do_dang_ky'  AND object_id=OBJECT_ID(N'dbo.tien_do_hoc'))
    CREATE INDEX idx_tien_do_dang_ky  ON dbo.tien_do_hoc(ma_dang_ky, da_hoan_thanh);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'idx_danh_gia_khoa_hoc' AND object_id=OBJECT_ID(N'dbo.danh_gia_khoa_hoc'))
    CREATE INDEX idx_danh_gia_khoa_hoc ON dbo.danh_gia_khoa_hoc(ma_khoa_hoc, so_sao);
GO

/* ================================================================
   17. TRIGGER TU DONG TANG SO_LUOT_DA_DUNG  [FIX-08]
   ================================================================ */
CREATE OR ALTER TRIGGER dbo.trg_don_hang_ma_giam_gia
ON dbo.don_hang AFTER INSERT, UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF TRIGGER_NESTLEVEL() > 1 RETURN;

    /* Tang so_luot_da_dung theo tap hop khi don hang lan dau chuyen sang 'da thanh toan' */
    WITH CouponCounts AS (
        SELECT i.ma_giam_gia, COUNT(*) AS cnt
        FROM inserted i
        LEFT JOIN deleted d ON d.ma_don_hang = i.ma_don_hang
        WHERE i.trang_thai = N'da thanh toan'
          AND (d.ma_don_hang IS NULL OR d.trang_thai <> N'da thanh toan')
          AND i.ma_giam_gia IS NOT NULL
        GROUP BY i.ma_giam_gia
    )
    UPDATE mgg
    SET so_luot_da_dung = mgg.so_luot_da_dung + c.cnt
    FROM dbo.ma_giam_gia mgg
    JOIN CouponCounts c ON c.ma_giam_gia = mgg.ma_giam_gia;

    /* Kiem tra gioi han su dung */
    IF EXISTS (
        SELECT 1 FROM inserted i JOIN dbo.ma_giam_gia mgg ON mgg.ma_giam_gia = i.ma_giam_gia
        WHERE i.trang_thai = N'da thanh toan'
          AND mgg.so_luong_toi_da IS NOT NULL
          AND mgg.so_luot_da_dung > mgg.so_luong_toi_da
    )
        THROW 50120, N'Ma giam gia da het luot su dung.', 1;

    /* Cap nhat ngay_cap_nhat neu chua cap nhat */
    IF NOT UPDATE(ngay_cap_nhat)
    BEGIN
        UPDATE dh SET ngay_cap_nhat = SYSDATETIME()
        FROM dbo.don_hang dh JOIN inserted i ON i.ma_don_hang = dh.ma_don_hang;
    END
END
GO

/* ================================================================
   HUONG DAN TEST PHAN QUYEN
   ================================================================
   SELECT id, email, vai_tro FROM dbo.nguoi_dung;

   EXEC dbo.sp_SetCurrentUser @UserId = 'GUID_ADMIN';
   EXEC dbo.sp_SetCurrentUser @UserId = 'GUID_TEACHER';
   EXEC dbo.sp_SetCurrentUser @UserId = 'GUID_STUDENT';

   SELECT dbo.fn_CurrentUserId() AS CurrentUserId,
          dbo.fn_IsAdmin()       AS IsAdmin,
          dbo.fn_IsTeacher()     AS IsTeacher,
          dbo.fn_IsStudent()     AS IsStudent;

   LUU Y BAO MAT:
   - Backend xac minh chu ky callback/webhook thanh toan truoc khi cap quyen.
   - Mat khau hash bang Argon2id/bcrypt o backend, khong luu plaintext.
   ================================================================ */
GO

/* ================================================================
   18. DU LIEU KHOA HOC & HOC TAP MAC DINH (CHUAN HOA TU SQL SERVER)
   ================================================================ */
USE [QuanLyDaoTao_HopNhat];
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRY
  BEGIN TRANSACTION;

  DECLARE @adminId UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.nguoi_dung WHERE email = N'admin@demo.local');
  DECLARE @teacherId UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.nguoi_dung WHERE email = N'teacher@demo.local');
  DECLARE @studentId UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.nguoi_dung WHERE email = N'student@demo.local');
  DECLARE @vnpayId UNIQUEIDENTIFIER = (SELECT TOP 1 ma_cong FROM dbo.cong_thanh_toan WHERE [ten_cong] = N'VNPay' OR [ma_cong] = N'3851D084-E960-4858-9299-CE38D79DC964');
  DECLARE @catToeicId UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.danh_muc_khoa_hoc WHERE [id] = N'885BC057-8578-48D2-817D-5DE48F1D340F' OR [ten_danh_muc] = N'Luyện thi TOEIC 4 Kỹ Năng');
  DECLARE @catIeltsId UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.danh_muc_khoa_hoc WHERE [id] = N'3A7C7069-E422-4AB7-B403-80D6FD1F096B' OR [ten_danh_muc] = N'Luyện thi IELTS Academic');

  IF @vnpayId IS NULL
  BEGIN
    SET @vnpayId = N'3851D084-E960-4858-9299-CE38D79DC964';
    INSERT dbo.[cong_thanh_toan] ([ma_cong], [ten_cong], [phi_giao_dich], [kich_hoat], [ngay_tao]) VALUES (@vnpayId, N'VNPay', 0, 1, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5150082', 126));
  END;
  IF @catToeicId IS NULL
  BEGIN
    SET @catToeicId = N'885BC057-8578-48D2-817D-5DE48F1D340F';
    INSERT dbo.[danh_muc_khoa_hoc] ([id], [ten_danh_muc], [ngay_tao]) VALUES (@catToeicId, N'Luyện thi TOEIC 4 Kỹ Năng', CONVERT(datetime2(7), N'2026-11-20T17:15:26.4284790', 126));
  END;
  IF @catIeltsId IS NULL
  BEGIN
    SET @catIeltsId = N'3A7C7069-E422-4AB7-B403-80D6FD1F096B';
    INSERT dbo.[danh_muc_khoa_hoc] ([id], [ten_danh_muc], [ngay_tao]) VALUES (@catIeltsId, N'Luyện thi IELTS Academic', CONVERT(datetime2(7), N'2026-11-20T17:15:26.4284790', 126));
  END;

  -- khoa_hoc: 3 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'11111111-1111-4111-8111-111111111101' OR ([danh_muc_id]=@catToeicId AND [ten_khoa_hoc]=N'TOEIC Intensive 650+ (Listening & Reading ETS 2026)'))
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'11111111-1111-4111-8111-111111111101', N'TOEIC Intensive 650+ (Listening & Reading ETS 2026)', @catToeicId, N'Khóa học chiến thuật giải đề TOEIC ETS chuẩn quốc tế, nắm vững 7 Parts Listening & Reading và bộ từ vựng ăn điểm 650-750+.', N'trung cap', N'da xuat ban', N'TOEIC', 1500000, @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.4284790', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.4284790', 126), N'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80', N'TOEIC 400+', 650, N'ket hop', 45, 365, 1, N'da duyet');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'11111111-1111-4111-8111-111111111102' OR ([danh_muc_id]=@catToeicId AND [ten_khoa_hoc]=N'TOEIC Master 800+ Toàn Diện & Giải Đề Thực Chiến'))
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'11111111-1111-4111-8111-111111111102', N'TOEIC Master 800+ Toàn Diện & Giải Đề Thực Chiến', @catToeicId, N'Chinh phục mốc 800-900+ TOEIC với bộ đề ETS mới nhất, phân tích bẫy Part 3, 4, 7 và luyện phản xạ tốc độ cao.', N'nang cao', N'da xuat ban', N'TOEIC', 2200000, @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.4284790', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.4284790', 126), N'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80', N'TOEIC 600+', 800, N'tu hoc', 60, 365, 1, N'da duyet');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'11111111-1111-4111-8111-111111111103' OR ([danh_muc_id]=@catIeltsId AND [ten_khoa_hoc]=N'IELTS Academic 6.5+ Foundation to Intensive'))
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'11111111-1111-4111-8111-111111111103', N'IELTS Academic 6.5+ Foundation to Intensive', @catIeltsId, N'Lộ trình bài bản 4 kỹ năng Nghe - Nói - Đọc - Viết chuẩn Cambridge, chấm chữa Writing Task 1 & 2 chi tiết.', N'trung cap', N'da xuat ban', N'IELTS', 3200000, @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.4284790', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.4284790', 126), N'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80', N'IELTS 4.5+', 6.5, N'ket hop', 72, 365, 1, N'da duyet');
  END;

  -- chuong_khoa_hoc: 3 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[chuong_khoa_hoc] WHERE [ma_chuong]=N'22222222-2222-4222-8222-222222222201')
  BEGIN
    INSERT dbo.[chuong_khoa_hoc] ([ma_chuong], [ma_khoa_hoc], [ten_chuong], [mo_ta], [thu_tu], [ngay_tao], [ngay_cap_nhat]) VALUES (N'22222222-2222-4222-8222-222222222201', N'11111111-1111-4111-8111-111111111101', N'Chương 1: Chiến thuật Listening Part 1 & Part 2', N'Phương pháp loại trừ bẫy âm thanh và câu hỏi Wh-Questions', 1, CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chuong_khoa_hoc] WHERE [ma_chuong]=N'22222222-2222-4222-8222-222222222202')
  BEGIN
    INSERT dbo.[chuong_khoa_hoc] ([ma_chuong], [ma_khoa_hoc], [ten_chuong], [mo_ta], [thu_tu], [ngay_tao], [ngay_cap_nhat]) VALUES (N'22222222-2222-4222-8222-222222222202', N'11111111-1111-4111-8111-111111111101', N'Chương 2: Kỹ năng Skimming & Scanning Reading Part 5, 6, 7', N'Ngữ pháp trọng tâm và đọc hiểu đoạn văn đôi/ba', 2, CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chuong_khoa_hoc] WHERE [ma_chuong]=N'22222222-2222-4222-8222-222222222203')
  BEGIN
    INSERT dbo.[chuong_khoa_hoc] ([ma_chuong], [ma_khoa_hoc], [ten_chuong], [mo_ta], [thu_tu], [ngay_tao], [ngay_cap_nhat]) VALUES (N'22222222-2222-4222-8222-222222222203', N'11111111-1111-4111-8111-111111111102', N'Chương 1: Chuyên đề Bẫy hội thoại Part 3 & Bài nói chuyện Part 4', N'Kỹ thuật đọc trước câu hỏi và bắt từ khóa đồng nghĩa (Paraphrasing)', 1, CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;

  -- noi_dung_khoa_hoc: 4 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[noi_dung_khoa_hoc] WHERE [ma_noi_dung]=N'33333333-3333-4333-8333-333333333301')
  BEGIN
    INSERT dbo.[noi_dung_khoa_hoc] ([ma_noi_dung], [ma_chuong], [tieu_de], [loai_noi_dung], [noi_dung], [duong_dan_video], [tai_lieu_dinh_kem], [thoi_luong_phut], [thu_tu], [trang_thai_duyet], [ngay_tao]) VALUES (N'33333333-3333-4333-8333-333333333301', N'22222222-2222-4222-8222-222222222201', N'Bài 1: Bí quyết xử lý tranh tả người & tả vật trong TOEIC Part 1', N'video', N'Tổng hợp 50 động từ thường gặp nhất trong tranh tả người (wearing vs. putting on, holding, examining) và bẫy thì hiện tại tiếp diễn bị động (is being + V3/ed).', N'https://www.youtube.com/embed/dQw4w9WgXcQ', N'/uploads/docs/TOEIC_Part1_Vocabulary_ETS2026.pdf', 15, 1, N'da duyet', CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[noi_dung_khoa_hoc] WHERE [ma_noi_dung]=N'33333333-3333-4333-8333-333333333302')
  BEGIN
    INSERT dbo.[noi_dung_khoa_hoc] ([ma_noi_dung], [ma_chuong], [tieu_de], [loai_noi_dung], [noi_dung], [duong_dan_video], [tai_lieu_dinh_kem], [thoi_luong_phut], [thu_tu], [trang_thai_duyet], [ngay_tao]) VALUES (N'33333333-3333-4333-8333-333333333302', N'22222222-2222-4222-8222-222222222201', N'Bài 2: Tuyệt chiêu bắt câu trả lời gián tiếp trong TOEIC Part 2', N'video', N'Phân tích các dạng câu trả lời gián tiếp: "I am not sure", "Let me check the schedule", "Ask Ms. Parker" luôn đúng trên 85% trong đề thi thật.', N'https://www.youtube.com/embed/dQw4w9WgXcQ', N'/uploads/docs/TOEIC_Part2_QuestionResponse.pdf', 20, 2, N'da duyet', CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[noi_dung_khoa_hoc] WHERE [ma_noi_dung]=N'33333333-3333-4333-8333-333333333303')
  BEGIN
    INSERT dbo.[noi_dung_khoa_hoc] ([ma_noi_dung], [ma_chuong], [tieu_de], [loai_noi_dung], [noi_dung], [duong_dan_video], [tai_lieu_dinh_kem], [thoi_luong_phut], [thu_tu], [trang_thai_duyet], [ngay_tao]) VALUES (N'33333333-3333-4333-8333-333333333303', N'22222222-2222-4222-8222-222222222202', N'Bài 3: Hệ thống Từ loại & Chia động từ siêu tốc trong 10 giây (Part 5)', N'video', N'Công thức nhận biết hậu tố Danh - Động - Tính - Trạng và các cấu trúc giả định thức, đảo ngữ câu điều kiện loại 1, 2, 3.', N'https://www.youtube.com/embed/dQw4w9WgXcQ', N'/uploads/docs/TOEIC_Part5_Grammar_Formulas.pdf', 25, 1, N'da duyet', CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[noi_dung_khoa_hoc] WHERE [ma_noi_dung]=N'33333333-3333-4333-8333-333333333304')
  BEGIN
    INSERT dbo.[noi_dung_khoa_hoc] ([ma_noi_dung], [ma_chuong], [tieu_de], [loai_noi_dung], [noi_dung], [tai_lieu_dinh_kem], [thoi_luong_phut], [thu_tu], [trang_thai_duyet], [ngay_tao]) VALUES (N'33333333-3333-4333-8333-333333333304', N'22222222-2222-4222-8222-222222222202', N'Bài 4: Chiến thuật giải nhanh đoạn văn kép & ba (Double/Triple Passages - Part 7)', N'bai doc', N'Cách liên kết thông tin giữa Email - Bảng biểu - Thông báo để tìm đáp án câu suy luận (Inference Questions) không tốn thời gian.', N'/uploads/docs/TOEIC_Part7_Reading_Strategies.pdf', 30, 2, N'da duyet', CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;

  -- lop_hoc: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'44444444-4444-4444-8444-444444444401' OR ([khoa_hoc_id]=N'11111111-1111-4111-8111-111111111101' AND [ten_lop]=N'TOEIC-650-K26A'))
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'44444444-4444-4444-8444-444444444401', N'11111111-1111-4111-8111-111111111101', N'TOEIC-650-K26A', @teacherId, 35, CAST(N'2026-10-21' AS date), CAST(N'2027-01-19' AS date), N'dang dien ra', CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'44444444-4444-4444-8444-444444444402' OR ([khoa_hoc_id]=N'11111111-1111-4111-8111-111111111102' AND [ten_lop]=N'TOEIC-800-K26B'))
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'44444444-4444-4444-8444-444444444402', N'11111111-1111-4111-8111-111111111102', N'TOEIC-800-K26B', @teacherId, 30, CAST(N'2026-11-27' AS date), CAST(N'2027-02-18' AS date), N'sap dien ra', CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.4450732', 126));
  END;

  -- ghi_danh: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'44444444-4444-4444-8444-444444444401' AND [hoc_vien_id]=@studentId)
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'44444444-4444-4444-8444-444444444401', @studentId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.4616634', 126), N'dang hoc', 700, CONVERT(datetime2(7), N'2026-11-20T17:15:26.4616634', 126));
  END;

  -- bai_hoc: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_hoc] WHERE [id]=N'88888888-8888-4888-8888-888888888801')
  BEGIN
    INSERT dbo.[bai_hoc] ([id], [lop_hoc_id], [khoa_hoc_id], [tieu_de], [noi_dung], [thu_tu], [loai_noi_dung], [trang_thai], [ngay_tao]) VALUES (N'88888888-8888-4888-8888-888888888801', N'44444444-4444-4444-8444-444444444401', N'11111111-1111-4111-8111-111111111101', N'Tài liệu Chiến thuật Listening Part 1 & 2', N'Bộ slide và PDF từ vựng Listening ETS 2026', 1, N'tai lieu', N'da xuat ban', CONVERT(datetime2(7), N'2026-11-20T17:15:26.5468827', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_hoc] WHERE [id]=N'88888888-8888-4888-8888-888888888802')
  BEGIN
    INSERT dbo.[bai_hoc] ([id], [lop_hoc_id], [khoa_hoc_id], [tieu_de], [noi_dung], [thu_tu], [loai_noi_dung], [trang_thai], [ngay_tao]) VALUES (N'88888888-8888-4888-8888-888888888802', N'44444444-4444-4444-8444-444444444401', N'11111111-1111-4111-8111-111111111101', N'Tài liệu Ngữ pháp & Đọc hiểu Reading Part 5 - 7', N'Tổng hợp công thức ngữ pháp và bộ đề Reading', 2, N'tai lieu', N'da xuat ban', CONVERT(datetime2(7), N'2026-11-20T17:15:26.5468827', 126));
  END;

  -- tai_lieu: 3 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[tai_lieu] WHERE [id]=N'88888888-8888-4888-8888-888888888811')
  BEGIN
    INSERT dbo.[tai_lieu] ([id], [bai_hoc_id], [ten_file], [duong_dan_tep], [dung_luong_kb], [nguoi_tai_id], [ngay_tai_len]) VALUES (N'88888888-8888-4888-8888-888888888811', N'88888888-8888-4888-8888-888888888801', N'ETS_2026_Listening_Part1_2_Workbook.pdf', N'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 2450, @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5605613', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[tai_lieu] WHERE [id]=N'88888888-8888-4888-8888-888888888812')
  BEGIN
    INSERT dbo.[tai_lieu] ([id], [bai_hoc_id], [ten_file], [duong_dan_tep], [dung_luong_kb], [nguoi_tai_id], [ngay_tai_len]) VALUES (N'88888888-8888-4888-8888-888888888812', N'88888888-8888-4888-8888-888888888801', N'600_Essential_Words_For_TOEIC.pdf', N'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 5120, @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5605613', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[tai_lieu] WHERE [id]=N'88888888-8888-4888-8888-888888888813')
  BEGIN
    INSERT dbo.[tai_lieu] ([id], [bai_hoc_id], [ten_file], [duong_dan_tep], [dung_luong_kb], [nguoi_tai_id], [ngay_tai_len]) VALUES (N'88888888-8888-4888-8888-888888888813', N'88888888-8888-4888-8888-888888888802', N'TOEIC_Part5_6_7_Grammar_And_Reading_Key.pdf', N'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 3840, @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5605613', 126));
  END;

  -- bai_tap: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_tap] WHERE [id]=N'99999999-9999-4999-8999-999999999901')
  BEGIN
    INSERT dbo.[bai_tap] ([id], [lop_hoc_id], [tieu_de], [mo_ta], [han_nop], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat]) VALUES (N'99999999-9999-4999-8999-999999999901', N'44444444-4444-4444-8444-444444444401', N'Bài tập 1: Phân tích & Chép chính tả 30 câu Listening Part 2', N'Nghe file audio đính kèm, chép chính tả (Dictation) và dịch nghĩa 30 câu hỏi - đáp Part 2. Nộp file .pdf, .docx hoặc .zip dưới 50MB.', CONVERT(datetime2(7), N'2026-11-30T17:15:26.5700529', 126), @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5700529', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.5700529', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_tap] WHERE [id]=N'99999999-9999-4999-8999-999999999902')
  BEGIN
    INSERT dbo.[bai_tap] ([id], [lop_hoc_id], [tieu_de], [mo_ta], [han_nop], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat]) VALUES (N'99999999-9999-4999-8999-999999999902', N'44444444-4444-4444-8444-444444444401', N'Bài tập 2: Giải chi tiết 40 câu ngữ pháp Part 5 (Đề ETS Test 01)', N'Trình bày rõ lý do chọn đáp án và từ loại của 40 câu Part 5 trong đề ETS Test 01.', CONVERT(datetime2(7), N'2026-12-04T17:15:26.5700529', 126), @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5700529', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.5700529', 126));
  END;

  -- bai_tap_nop: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_tap_nop] WHERE [id]=N'EADD06DC-7096-4C4E-A122-21D82FA06C65')
  BEGIN
    INSERT dbo.[bai_tap_nop] ([id], [bai_tap_id], [hoc_vien_id], [duong_dan_file], [ngay_nop], [diem], [nhan_xet], [nguoi_cham_id], [ngay_cham], [ngay_cap_nhat]) VALUES (N'EADD06DC-7096-4C4E-A122-21D82FA06C65', N'99999999-9999-4999-8999-999999999901', @studentId, N'/uploads/assignments/BaiTap1_Dictation_Part2_HocVienDemo.pdf', CONVERT(datetime2(7), N'2026-11-20T17:15:26.5740705', 126), 85, N'Chép chính tả rất tốt, chú ý phát âm nối âm ở câu 14 và 22.', @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5740705', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.5740705', 126));
  END;

  -- bai_kiem_tra: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_kiem_tra] WHERE [id]=N'BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB01')
  BEGIN
    INSERT dbo.[bai_kiem_tra] ([id], [lop_hoc_id], [tieu_de], [loai_bai_thi], [loai_ky_thi], [thoi_gian_phut], [diem_dat], [so_lan_lam_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [ngay_tao], [ngay_cap_nhat]) VALUES (N'BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB01', N'44444444-4444-4444-8444-444444444401', N'Thi Giữa Kỳ: TOEIC Progress Test (100 câu)', N'giua ky', N'TOEIC', 60, 50, 1, CONVERT(datetime2(7), N'2026-11-15T17:15:26.6161124', 126), CONVERT(datetime2(7), N'2026-11-16T17:15:26.6161124', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.6161124', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.6161124', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_kiem_tra] WHERE [id]=N'BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB02')
  BEGIN
    INSERT dbo.[bai_kiem_tra] ([id], [lop_hoc_id], [tieu_de], [loai_bai_thi], [loai_ky_thi], [thoi_gian_phut], [diem_dat], [so_lan_lam_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [ngay_tao], [ngay_cap_nhat]) VALUES (N'BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB02', N'44444444-4444-4444-8444-444444444401', N'Thi Cuối Kỳ: TOEIC Full Actual Test ETS (200 câu)', N'cuoi ky', N'TOEIC', 120, 60, 1, CONVERT(datetime2(7), N'2026-11-27T17:15:26.6161124', 126), CONVERT(datetime2(7), N'2026-11-28T17:15:26.6161124', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.6161124', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.6161124', 126));
  END;

  -- bai_lam: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_lam] WHERE [id]=N'6C335EF2-B375-43E7-B7BC-A78C836A081B')
  BEGIN
    INSERT dbo.[bai_lam] ([id], [bai_kiem_tra_id], [hoc_vien_id], [diem_so], [lan_lam_thu], [ngay_nop]) VALUES (N'6C335EF2-B375-43E7-B7BC-A78C836A081B', N'BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB01', @studentId, 78, 1, CONVERT(datetime2(7), N'2026-11-20T17:15:26.6161124', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[bai_lam] WHERE [id]=N'D698A203-D0E0-46F6-8D93-C668CD72DB59')
  BEGIN
    INSERT dbo.[bai_lam] ([id], [bai_kiem_tra_id], [hoc_vien_id], [diem_so], [lan_lam_thu], [ngay_nop]) VALUES (N'D698A203-D0E0-46F6-8D93-C668CD72DB59', N'BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBB02', @studentId, 82, 1, CONVERT(datetime2(7), N'2026-11-20T17:15:26.6161124', 126));
  END;

  -- quiz: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[quiz] WHERE [id]=N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01')
  BEGIN
    INSERT dbo.[quiz] ([id], [lop_hoc_id], [tieu_de], [thoi_gian_lam_bai], [so_lan_lam_toi_da], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat]) VALUES (N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01', N'44444444-4444-4444-8444-444444444401', N'Mini Test 01: Ngữ pháp & Từ vựng TOEIC Part 5 (Chuẩn ETS)', 15, 5, @teacherId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5929475', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.5929475', 126));
  END;

  -- cau_hoi_quiz: 5 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[cau_hoi_quiz] WHERE [id]=N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11')
  BEGIN
    INSERT dbo.[cau_hoi_quiz] ([id], [quiz_id], [noi_dung_cau_hoi], [thu_tu]) VALUES (N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01', N'Câu 1: Ms.akawa will _______ the quarterly financial report before presenting it to the board of directors.', 1);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[cau_hoi_quiz] WHERE [id]=N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12')
  BEGIN
    INSERT dbo.[cau_hoi_quiz] ([id], [quiz_id], [noi_dung_cau_hoi], [thu_tu]) VALUES (N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01', N'Câu 2: All employees are required to submit their travel expense claims _______ Friday afternoon.', 2);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[cau_hoi_quiz] WHERE [id]=N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13')
  BEGIN
    INSERT dbo.[cau_hoi_quiz] ([id], [quiz_id], [noi_dung_cau_hoi], [thu_tu]) VALUES (N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01', N'Câu 3: The new marketing campaign was _______ successful that sales increased by 35% in one month.', 3);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[cau_hoi_quiz] WHERE [id]=N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14')
  BEGIN
    INSERT dbo.[cau_hoi_quiz] ([id], [quiz_id], [noi_dung_cau_hoi], [thu_tu]) VALUES (N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01', N'Câu 4: _______ the inclement weather, the outdoor charity concert proceeded as scheduled.', 4);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[cau_hoi_quiz] WHERE [id]=N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15')
  BEGIN
    INSERT dbo.[cau_hoi_quiz] ([id], [quiz_id], [noi_dung_cau_hoi], [thu_tu]) VALUES (N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01', N'Câu 5: Customers who purchase the premium software package will receive complimentary technical _______.', 5);
  END;

  -- dap_an_quiz: 20 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'0F397387-83CB-44AF-852A-128207FC348A')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'0F397387-83CB-44AF-852A-128207FC348A', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14', N'(B) Although', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'FF93A70C-DCE2-429F-976A-389BC127326D')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'FF93A70C-DCE2-429F-976A-389BC127326D', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13', N'(B) such', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'C992BDC0-806B-4CD1-8F2A-3BA5D4FFB438')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'C992BDC0-806B-4CD1-8F2A-3BA5D4FFB438', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11', N'(C) reviewing', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'F5538D42-E786-4C2A-B910-460EA3C322A8')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'F5538D42-E786-4C2A-B910-460EA3C322A8', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15', N'(C) assisted', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'E13EA0EB-A937-46DB-92D6-52503E0E3DF2')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'E13EA0EB-A937-46DB-92D6-52503E0E3DF2', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11', N'(A) review', 1);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'84CAEAEE-597E-4718-944A-52E316C64C1D')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'84CAEAEE-597E-4718-944A-52E316C64C1D', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12', N'(C) during', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'19A338D7-1CD7-47E9-A55A-608F0F2AB1F5')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'19A338D7-1CD7-47E9-A55A-608F0F2AB1F5', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15', N'(D) assisting', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'0235515B-8150-422F-AC5E-8536CDB9E04B')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'0235515B-8150-422F-AC5E-8536CDB9E04B', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11', N'(B) reviewed', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'6D65F935-3BFC-4FA2-BB8A-9D03020728C4')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'6D65F935-3BFC-4FA2-BB8A-9D03020728C4', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15', N'(B) assist', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'5723CD03-8C2B-4220-B97C-A679700C6A56')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'5723CD03-8C2B-4220-B97C-A679700C6A56', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13', N'(D) too', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'452C0661-D90C-452C-9E9F-AC49D28EB5A1')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'452C0661-D90C-452C-9E9F-AC49D28EB5A1', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA11', N'(D) reviewer', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'6552E2D0-0512-4F0F-ACBD-B0188A137A32')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'6552E2D0-0512-4F0F-ACBD-B0188A137A32', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA15', N'(A) assistance', 1);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'EF1EED93-3F2A-4273-863B-B1D77D6ABE4A')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'EF1EED93-3F2A-4273-863B-B1D77D6ABE4A', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14', N'(A) Despite', 1);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'907FAEC2-41F4-41EC-B3E3-BDCFA70F45B2')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'907FAEC2-41F4-41EC-B3E3-BDCFA70F45B2', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12', N'(D) while', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'8FF73ADA-B840-4351-9151-BF95AB103D27')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'8FF73ADA-B840-4351-9151-BF95AB103D27', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14', N'(C) Because', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'0D9B032A-1884-4104-A129-C14C4A24C31E')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'0D9B032A-1884-4104-A129-C14C4A24C31E', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12', N'(B) until', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'02D75C12-FCCD-409A-A2AB-C4B4D19DD82B')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'02D75C12-FCCD-409A-A2AB-C4B4D19DD82B', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13', N'(C) very', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'E5C8A296-B496-45D3-8FBD-C4FD1940E6A5')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'E5C8A296-B496-45D3-8FBD-C4FD1940E6A5', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA14', N'(D) Even though', 0);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'7090E00A-1CB9-4A1C-803A-EF8E4AE76062')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'7090E00A-1CB9-4A1C-803A-EF8E4AE76062', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA12', N'(A) by', 1);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[dap_an_quiz] WHERE [id]=N'25A88CBF-3B3D-4CE0-9A79-F3753F96D847')
  BEGIN
    INSERT dbo.[dap_an_quiz] ([id], [cau_hoi_id], [noi_dung_dap_an], [la_dap_an_dung]) VALUES (N'25A88CBF-3B3D-4CE0-9A79-F3753F96D847', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA13', N'(A) so', 1);
  END;

  -- ket_qua_quiz: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[ket_qua_quiz] WHERE [id]=N'3337ED42-4EBE-47C0-8618-B5652190BA98')
  BEGIN
    INSERT dbo.[ket_qua_quiz] ([id], [quiz_id], [hoc_vien_id], [diem], [lan_lam_thu], [ngay_nop], [ngay_cap_nhat]) VALUES (N'3337ED42-4EBE-47C0-8618-B5652190BA98', N'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAA01', @studentId, 80, 1, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5973220', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.5973220', 126));
  END;

  -- lich_hoc: 5 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC01')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC01', N'44444444-4444-4444-8444-444444444401', @teacherId, CAST(N'2026-11-06' AS date), CAST(N'18:30:00' AS time(7)), CAST(N'20:30:00' AS time(7)), N'Phòng A201', N'https://meet.google.com/toeic-k26a-01');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC02')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC02', N'44444444-4444-4444-8444-444444444401', @teacherId, CAST(N'2026-11-10' AS date), CAST(N'18:30:00' AS time(7)), CAST(N'20:30:00' AS time(7)), N'Phòng A201', N'https://meet.google.com/toeic-k26a-02');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC03')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC03', N'44444444-4444-4444-8444-444444444401', @teacherId, CAST(N'2026-11-13' AS date), CAST(N'18:30:00' AS time(7)), CAST(N'20:30:00' AS time(7)), N'Phòng A201', N'https://meet.google.com/toeic-k26a-03');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC04')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC04', N'44444444-4444-4444-8444-444444444401', @teacherId, CAST(N'2026-11-17' AS date), CAST(N'18:30:00' AS time(7)), CAST(N'20:30:00' AS time(7)), N'Phòng A201', N'https://meet.google.com/toeic-k26a-04');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC05')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC05', N'44444444-4444-4444-8444-444444444401', @teacherId, CAST(N'2026-11-22' AS date), CAST(N'18:30:00' AS time(7)), CAST(N'20:30:00' AS time(7)), N'Phòng A201', N'https://meet.google.com/toeic-k26a-05');
  END;

  -- diem_danh: 4 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'278B34F8-31B2-4715-B98A-557AFAABE446')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'278B34F8-31B2-4715-B98A-557AFAABE446', N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC02', @studentId, N'co mat', CONVERT(datetime2(7), N'2026-11-20T17:15:26.6587673', 126), @teacherId);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'0BFF57B9-3EFD-4FEB-9328-5D58158F0261')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'0BFF57B9-3EFD-4FEB-9328-5D58158F0261', N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC01', @studentId, N'co mat', CONVERT(datetime2(7), N'2026-11-20T17:15:26.6587673', 126), @teacherId);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'62DF8CF6-02CF-4BE3-B074-6E822FD0EC7A')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'62DF8CF6-02CF-4BE3-B074-6E822FD0EC7A', N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC04', @studentId, N'co mat', CONVERT(datetime2(7), N'2026-11-20T17:15:26.6587673', 126), @teacherId);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'82755C6D-9E20-44D3-9891-BA04E0F0BC43')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'82755C6D-9E20-44D3-9891-BA04E0F0BC43', N'CCCCCCCC-CCCC-4CCC-8CCC-CCCCCCCCCC03', @studentId, N'di tre', CONVERT(datetime2(7), N'2026-11-20T17:15:26.6587673', 126), @teacherId);
  END;

  -- ma_giam_gia: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[ma_giam_gia] WHERE [ma_giam_gia]=N'55555555-5555-4555-8555-555555555501' OR [ma_code]=N'TOEIC20')
  BEGIN
    INSERT dbo.[ma_giam_gia] ([ma_giam_gia], [ma_code], [loai_giam], [gia_tri_giam], [ngay_bat_dau], [ngay_ket_thuc], [so_luong_toi_da], [so_luot_da_dung], [kich_hoat], [ma_admin_tao], [ngay_tao]) VALUES (N'55555555-5555-4555-8555-555555555501', N'TOEIC20', N'phan tram', 20, CONVERT(datetime2(7), N'2026-11-05T17:15:26.5127399', 126), CONVERT(datetime2(7), N'2027-01-19T17:15:26.5127399', 126), 100, 1, 1, @adminId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5127399', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ma_giam_gia] WHERE [ma_giam_gia]=N'55555555-5555-4555-8555-555555555502' OR [ma_code]=N'GIAM300K')
  BEGIN
    INSERT dbo.[ma_giam_gia] ([ma_giam_gia], [ma_code], [loai_giam], [gia_tri_giam], [ngay_bat_dau], [ngay_ket_thuc], [so_luong_toi_da], [so_luot_da_dung], [kich_hoat], [ma_admin_tao], [ngay_tao]) VALUES (N'55555555-5555-4555-8555-555555555502', N'GIAM300K', N'tien mat', 300000, CONVERT(datetime2(7), N'2026-11-05T17:15:26.5127399', 126), CONVERT(datetime2(7), N'2027-01-19T17:15:26.5127399', 126), 50, 0, 1, @adminId, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5127399', 126));
  END;

  -- don_hang: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'66666666-6666-4666-8666-666666666601')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'66666666-6666-4666-8666-666666666601', @studentId, N'55555555-5555-4555-8555-555555555501', 1500000, 300000, 1200000, N'da thanh toan', CONVERT(datetime2(7), N'2026-11-20T17:15:26.5150082', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.5418006', 126));
  END;

  -- chi_tiet_don_hang: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'FCAD33F3-9EB9-4C49-8AF7-E3B987962562')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'FCAD33F3-9EB9-4C49-8AF7-E3B987962562', N'66666666-6666-4666-8666-666666666601', N'11111111-1111-4111-8111-111111111101', 1500000);
  END;

  -- thanh_toan: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'962B6CC8-5A83-4CCB-8081-0915CD4DDF9C')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [thoi_gian_xac_nhan]) VALUES (N'962B6CC8-5A83-4CCB-8081-0915CD4DDF9C', N'66666666-6666-4666-8666-666666666601', @vnpayId, 1200000, N'TXN-DEMO-001', N'thanh cong', CONVERT(datetime2(7), N'2026-11-20T17:15:26.5436066', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.5436066', 126));
  END;

  -- hoa_don: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[hoa_don] WHERE [ma_hoa_don]=N'1688BAF6-9791-49B3-9DB0-9D4B43C0D695' OR [so_hoa_don]=N'INV-2026-0001')
  BEGIN
    INSERT dbo.[hoa_don] ([ma_hoa_don], [so_hoa_don], [ma_don_hang], [ngay_xuat]) VALUES (N'1688BAF6-9791-49B3-9DB0-9D4B43C0D695', N'INV-2026-0001', N'66666666-6666-4666-8666-666666666601', CONVERT(datetime2(7), N'2026-11-20T17:15:26.5445009', 126));
  END;

  -- dang_ky_khoa_hoc: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[dang_ky_khoa_hoc] WHERE [ma_dang_ky]=N'77777777-7777-4777-8777-777777777701' OR ([ma_hoc_vien]=@studentId AND [ma_khoa_hoc]=N'11111111-1111-4111-8111-111111111101'))
  BEGIN
    INSERT dbo.[dang_ky_khoa_hoc] ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'77777777-7777-4777-8777-777777777701', @studentId, N'11111111-1111-4111-8111-111111111101', N'66666666-6666-4666-8666-666666666601', CONVERT(datetime2(7), N'2026-11-05T17:15:26.5445009', 126), CONVERT(datetime2(7), N'2027-11-05T17:15:26.5445009', 126), N'dang hoc');
  END;

  -- tien_do_hoc: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[tien_do_hoc] WHERE [ma_dang_ky]=N'77777777-7777-4777-8777-777777777701' AND [ma_noi_dung]=N'33333333-3333-4333-8333-333333333301')
  BEGIN
    INSERT dbo.[tien_do_hoc] ([ma_dang_ky], [ma_noi_dung], [da_hoan_thanh], [thoi_gian_xem], [ngay_cap_nhat]) VALUES (N'77777777-7777-4777-8777-777777777701', N'33333333-3333-4333-8333-333333333301', 1, 900, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5468827', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[tien_do_hoc] WHERE [ma_dang_ky]=N'77777777-7777-4777-8777-777777777701' AND [ma_noi_dung]=N'33333333-3333-4333-8333-333333333302')
  BEGIN
    INSERT dbo.[tien_do_hoc] ([ma_dang_ky], [ma_noi_dung], [da_hoan_thanh], [thoi_gian_xem], [ngay_cap_nhat]) VALUES (N'77777777-7777-4777-8777-777777777701', N'33333333-3333-4333-8333-333333333302', 1, 1200, CONVERT(datetime2(7), N'2026-11-20T17:15:26.5468827', 126));
  END;

  -- ghi_chu_bai_hoc: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_chu_bai_hoc] WHERE [id]=N'DD162D62-DEB9-4201-A2E0-D36584639948')
  BEGIN
    INSERT dbo.[ghi_chu_bai_hoc] ([id], [hoc_vien_id], [ma_noi_dung], [moc_thoi_gian], [noi_dung], [ngay_tao]) VALUES (N'DD162D62-DEB9-4201-A2E0-D36584639948', @studentId, N'33333333-3333-4333-8333-333333333301', N'04:15', N'Lưu ý phân biệt "putting on" (hành động đang mặc) và "wearing" (trạng thái đã mặc xong).', CONVERT(datetime2(7), N'2026-11-20T17:15:26.5468827', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_chu_bai_hoc] WHERE [id]=N'DD1F75D7-A663-423E-BA0E-D8A6C10BBA31')
  BEGIN
    INSERT dbo.[ghi_chu_bai_hoc] ([id], [hoc_vien_id], [ma_noi_dung], [moc_thoi_gian], [noi_dung], [ngay_tao]) VALUES (N'DD1F75D7-A663-423E-BA0E-D8A6C10BBA31', @studentId, N'33333333-3333-4333-8333-333333333301', N'09:30', N'Tranh không có người thì đáp án có "being" chắc chắn SAI (trừ "being displayed").', CONVERT(datetime2(7), N'2026-11-20T17:15:26.5468827', 126));
  END;

  -- thong_bao: 3 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[thong_bao] WHERE [id]=N'E69CED0E-389F-471D-B529-7D676C36B228')
  BEGIN
    INSERT dbo.[thong_bao] ([id], [nguoi_dung_id], [tieu_de], [noi_dung], [da_doc], [ngay_tao]) VALUES (N'E69CED0E-389F-471D-B529-7D676C36B228', @studentId, N'Giảng viên đã chấm điểm Bài tập 1 của bạn', N'Bạn đạt 85/100 điểm cho Bài tập 1: Phân tích & Chép chính tả 30 câu Listening Part 2.', 1, CONVERT(datetime2(7), N'2026-11-20T17:15:26.6782169', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thong_bao] WHERE [id]=N'15118556-1289-4BCA-AFBA-995A3523DDD6')
  BEGIN
    INSERT dbo.[thong_bao] ([id], [nguoi_dung_id], [tieu_de], [noi_dung], [da_doc], [ngay_tao]) VALUES (N'15118556-1289-4BCA-AFBA-995A3523DDD6', @studentId, N'Nhắc nhở hạn nộp Bài tập 2: Giải chi tiết 40 câu Part 5', N'Bài tập 2 của lớp TOEIC-650-K26A sắp đến hạn nộp. Bạn nhớ hoàn thành đúng hạn nhé!', 0, CONVERT(datetime2(7), N'2026-11-20T17:15:26.6782169', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thong_bao] WHERE [id]=N'E32245D7-A3EA-45FD-8C45-DB0102D2E73D')
  BEGIN
    INSERT dbo.[thong_bao] ([id], [nguoi_dung_id], [tieu_de], [noi_dung], [da_doc], [ngay_tao]) VALUES (N'E32245D7-A3EA-45FD-8C45-DB0102D2E73D', @studentId, N'Chào mừng bạn đến với khóa học TOEIC Intensive 650+!', N'Tài khoản của bạn đã được kích hoạt đầy đủ học liệu, bài tập và đề luyện thi ETS 2026.', 0, CONVERT(datetime2(7), N'2026-11-20T17:15:26.6782169', 126));
  END;

  -- yeu_cau_ho_tro: 1 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[yeu_cau_ho_tro] WHERE [id]=N'DDDDDDDD-DDDD-4DDD-8DDD-DDDDDDDDDD01')
  BEGIN
    INSERT dbo.[yeu_cau_ho_tro] ([id], [nguoi_dung_id], [tieu_de], [danh_muc], [trang_thai], [do_uu_tien], [ngay_tao], [ngay_cap_nhat]) VALUES (N'DDDDDDDD-DDDD-4DDD-8DDD-DDDDDDDDDD01', @studentId, N'Hỗ trợ tải file Audio Listening Part 2', N'ky thuat', N'dang xu ly', N'trung binh', CONVERT(datetime2(7), N'2026-11-20T17:15:26.6833700', 126), CONVERT(datetime2(7), N'2026-11-20T17:15:26.6833700', 126));
  END;

  -- phan_hoi_ho_tro: 2 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[phan_hoi_ho_tro] WHERE [id]=N'73F62B4A-B7FE-4D8E-A7ED-0D89FEAE7B60')
  BEGIN
    INSERT dbo.[phan_hoi_ho_tro] ([id], [yeu_cau_id], [nguoi_gui_id], [noi_dung], [ngay_gui]) VALUES (N'73F62B4A-B7FE-4D8E-A7ED-0D89FEAE7B60', N'DDDDDDDD-DDDD-4DDD-8DDD-DDDDDDDDDD01', @studentId, N'Em muốn xin thêm link tải dự phòng file Audio MP3 của bài tập tuần 2 ạ.', CONVERT(datetime2(7), N'2026-11-20T17:15:26.6873921', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[phan_hoi_ho_tro] WHERE [id]=N'E2130AAC-3932-414B-8C93-9D95B159BC85')
  BEGIN
    INSERT dbo.[phan_hoi_ho_tro] ([id], [yeu_cau_id], [nguoi_gui_id], [noi_dung], [ngay_gui]) VALUES (N'E2130AAC-3932-414B-8C93-9D95B159BC85', N'DDDDDDDD-DDDD-4DDD-8DDD-DDDDDDDDDD01', @adminId, N'Chào bạn, Ban quản trị đã cập nhật thêm link Google Drive tốc độ cao trong mục Tài liệu khóa học nhé!', CONVERT(datetime2(7), N'2026-11-20T17:15:26.6873921', 126));
  END;

  COMMIT TRANSACTION;
END TRY
BEGIN CATCH
  IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
  THROW;
END CATCH;
GO

-- BEGIN DEMO DATA SEED
-- Demo SQL export: sample accounts, courses, enrollments, payments, schedules, and attendance.
-- Passwords: sample learners = 12345678; sample teachers = 123456789.
-- Safe to re-run: inserts are guarded; existing course enrollments are linked to their sample orders.
USE [QuanLyDaoTao_HopNhat];
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRY
  BEGIN TRANSACTION;

  -- danh_muc_khoa_hoc: resolve existing ID or insert
  DECLARE @dm_demo_id UNIQUEIDENTIFIER = (SELECT TOP 1 [id] FROM dbo.[danh_muc_khoa_hoc] WHERE [id]=N'01B0B38F-AD42-4867-BF58-F9E2A22CB80C' OR [ten_danh_muc]=N'luyen thi toeic cap toc');
  IF @dm_demo_id IS NULL
  BEGIN
    SET @dm_demo_id = N'01B0B38F-AD42-4867-BF58-F9E2A22CB80C';
    INSERT dbo.[danh_muc_khoa_hoc] ([id], [ten_danh_muc], [ngay_tao]) VALUES (@dm_demo_id, N'luyen thi toeic cap toc', CONVERT(datetime2(7), N'2026-12-03T18:07:04.2731417', 126));
  END;

  -- cong_thanh_toan: resolve existing VNPay gateway ID or insert
  DECLARE @vnpay_ma_cong UNIQUEIDENTIFIER = (SELECT TOP 1 [ma_cong] FROM dbo.[cong_thanh_toan] WHERE [ma_cong]=N'8DF581AD-6A60-419D-B38F-2E449492F6C1' OR [ten_cong]=N'VNPay');
  IF @vnpay_ma_cong IS NULL
  BEGIN
    SET @vnpay_ma_cong = N'8DF581AD-6A60-419D-B38F-2E449492F6C1';
    INSERT dbo.[cong_thanh_toan] ([ma_cong], [ten_cong], [phi_giao_dich], [kich_hoat], [ngay_tao]) VALUES (@vnpay_ma_cong, N'VNPay', 0, 1, CONVERT(datetime2(7), N'2026-12-03T18:41:52.6540444', 126));
  END;

  -- nguoi_dung: 8 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[nguoi_dung] WHERE [id]=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' OR [email]=N'hv.demo.20261212.05@example.invalid')
  BEGIN
    INSERT dbo.[nguoi_dung] ([id], [ho_ten], [email], [mat_khau_hash], [so_dien_thoai], [anh_dai_dien], [vai_tro], [trang_thai], [lan_dang_nhap_cuoi], [ngay_tao], [ngay_cap_nhat]) VALUES (N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'Võ Gia Bảo', N'hv.demo.20261212.05@example.invalid', N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS', NULL, NULL, N'hoc vien', N'dang hoat dong', NULL, CONVERT(datetime2(7), N'2026-12-12T18:49:13.8948252', 126), CONVERT(datetime2(7), N'2026-12-12T20:06:37.0463103', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[nguoi_dung] WHERE [id]=N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC' OR [email]=N'gv.demo.20261212.03@example.invalid')
  BEGIN
    INSERT dbo.[nguoi_dung] ([id], [ho_ten], [email], [mat_khau_hash], [so_dien_thoai], [anh_dai_dien], [vai_tro], [trang_thai], [lan_dang_nhap_cuoi], [ngay_tao], [ngay_cap_nhat]) VALUES (N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', N'Lê Quốc Bảo', N'gv.demo.20261212.03@example.invalid', N'$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC', NULL, NULL, N'giang vien', N'dang hoat dong', NULL, CONVERT(datetime2(7), N'2026-12-12T18:49:13.5810552', 126), CONVERT(datetime2(7), N'2026-12-12T20:06:37.0732147', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[nguoi_dung] WHERE [id]=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' OR [email]=N'hv.demo.20261212.03@example.invalid')
  BEGIN
    INSERT dbo.[nguoi_dung] ([id], [ho_ten], [email], [mat_khau_hash], [so_dien_thoai], [anh_dai_dien], [vai_tro], [trang_thai], [lan_dang_nhap_cuoi], [ngay_tao], [ngay_cap_nhat]) VALUES (N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'Lê Hoàng Nam', N'hv.demo.20261212.03@example.invalid', N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS', NULL, NULL, N'hoc vien', N'dang hoat dong', NULL, CONVERT(datetime2(7), N'2026-12-12T18:49:13.7653454', 126), CONVERT(datetime2(7), N'2026-12-12T20:06:37.0622054', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[nguoi_dung] WHERE [id]=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' OR [email]=N'hv.demo.20261212.02@example.invalid')
  BEGIN
    INSERT dbo.[nguoi_dung] ([id], [ho_ten], [email], [mat_khau_hash], [so_dien_thoai], [anh_dai_dien], [vai_tro], [trang_thai], [lan_dang_nhap_cuoi], [ngay_tao], [ngay_cap_nhat]) VALUES (N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'Trần Thị Bích Ngọc', N'hv.demo.20261212.02@example.invalid', N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS', NULL, NULL, N'hoc vien', N'dang hoat dong', NULL, CONVERT(datetime2(7), N'2026-12-12T18:49:13.7022143', 126), CONVERT(datetime2(7), N'2026-12-12T20:06:37.0642110', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[nguoi_dung] WHERE [id]=N'499F10BF-AA05-40E1-A512-A3289A8F854E' OR [email]=N'gv.demo.20261212.02@example.invalid')
  BEGIN
    INSERT dbo.[nguoi_dung] ([id], [ho_ten], [email], [mat_khau_hash], [so_dien_thoai], [anh_dai_dien], [vai_tro], [trang_thai], [lan_dang_nhap_cuoi], [ngay_tao], [ngay_cap_nhat]) VALUES (N'499F10BF-AA05-40E1-A512-A3289A8F854E', N'Trần Thị Thu Hà', N'gv.demo.20261212.02@example.invalid', N'$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC', NULL, NULL, N'giang vien', N'dang hoat dong', NULL, CONVERT(datetime2(7), N'2026-12-12T18:49:13.5095961', 126), CONVERT(datetime2(7), N'2026-12-12T20:06:37.0752182', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[nguoi_dung] WHERE [id]=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' OR [email]=N'hv.demo.20261212.01@example.invalid')
  BEGIN
    INSERT dbo.[nguoi_dung] ([id], [ho_ten], [email], [mat_khau_hash], [so_dien_thoai], [anh_dai_dien], [vai_tro], [trang_thai], [lan_dang_nhap_cuoi], [ngay_tao], [ngay_cap_nhat]) VALUES (N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'Nguyễn Minh Anh', N'hv.demo.20261212.01@example.invalid', N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS', NULL, NULL, N'hoc vien', N'dang hoat dong', CONVERT(datetime2(7), N'2026-12-12T19:53:30.8176539', 126), CONVERT(datetime2(7), N'2026-12-12T18:49:13.6427631', 126), CONVERT(datetime2(7), N'2026-12-12T20:06:37.0662117', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[nguoi_dung] WHERE [id]=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' OR [email]=N'hv.demo.20261212.04@example.invalid')
  BEGIN
    INSERT dbo.[nguoi_dung] ([id], [ho_ten], [email], [mat_khau_hash], [so_dien_thoai], [anh_dai_dien], [vai_tro], [trang_thai], [lan_dang_nhap_cuoi], [ngay_tao], [ngay_cap_nhat]) VALUES (N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'Phạm Thảo Vy', N'hv.demo.20261212.04@example.invalid', N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS', NULL, NULL, N'hoc vien', N'dang hoat dong', NULL, CONVERT(datetime2(7), N'2026-12-12T18:49:13.8338304', 126), CONVERT(datetime2(7), N'2026-12-12T20:06:37.0673042', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[nguoi_dung] WHERE [id]=N'A7310031-9284-4AFD-82B8-E54FD0A42325' OR [email]=N'gv.demo.20261212.01@example.invalid')
  BEGIN
    INSERT dbo.[nguoi_dung] ([id], [ho_ten], [email], [mat_khau_hash], [so_dien_thoai], [anh_dai_dien], [vai_tro], [trang_thai], [lan_dang_nhap_cuoi], [ngay_tao], [ngay_cap_nhat]) VALUES (N'A7310031-9284-4AFD-82B8-E54FD0A42325', N'Nguyễn Minh Quân', N'gv.demo.20261212.01@example.invalid', N'$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC', NULL, NULL, N'giang vien', N'dang hoat dong', CONVERT(datetime2(7), N'2026-12-12T19:33:05.6251345', 126), CONVERT(datetime2(7), N'2026-12-12T18:49:13.4281678', 126), CONVERT(datetime2(7), N'2026-12-12T20:06:37.0773287', 126));
  END;

  -- khoa_hoc: 7 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10')
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', N'DEMO 20261212 - TOEIC: Luyện đề tổng hợp mục tiêu 800+', @dm_demo_id, N'Khóa luyện đề tổng hợp TOEIC hướng tới mục tiêu 800+, kết hợp Listening và Reading, quản lý thời gian và phân tích câu hỏi suy luận bằng đề thực hành.', N'nang cao', N'da xuat ban', N'TOEIC', 20000, N'A7310031-9284-4AFD-82B8-E54FD0A42325', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9648583', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.6249873', 126), NULL, N'Co ban', 800, N'tu hoc', 20, 180, 1, N'da duyet');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB')
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', N'DEMO 20261212 - TOEIC: Đọc hiểu Part 6–7 tốc độ cao', @dm_demo_id, N'Khóa học luyện đọc TOEIC Part 6–7, thực hành hoàn thành đoạn văn, đọc lướt, xác định ý chính và đối chiếu thông tin trong nhiều văn bản.', N'trung cap', N'da xuat ban', N'TOEIC', 18000, N'499F10BF-AA05-40E1-A512-A3289A8F854E', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9583368', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.6671489', 126), NULL, N'Co ban', 650, N'tu hoc', 16, 180, 1, N'da duyet');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'41A3A8EE-FF30-4136-8C94-84B592691069')
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'41A3A8EE-FF30-4136-8C94-84B592691069', N'DEMO 20261212 - TOEIC: Ngữ pháp trọng điểm Part 5', @dm_demo_id, N'Khóa học TOEIC mẫu tập trung vào ngữ pháp Part 5, gồm cấu trúc câu, từ loại, hòa hợp chủ vị, liên từ và mệnh đề. Bài học giúp học viên chọn đáp án đúng theo ngữ cảnh.', N'trung cap', N'da xuat ban', N'TOEIC', 16000, N'A7310031-9284-4AFD-82B8-E54FD0A42325', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9553382', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.5323800', 126), NULL, N'Co ban', 600, N'tu hoc', 15, 180, 1, N'da duyet');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563')
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', N'DEMO 20261212 - TOEIC: Nghe hội thoại Part 3–4', @dm_demo_id, N'Khóa học luyện nghe TOEIC Part 3–4, tập trung theo dõi người nói, mục đích, thời gian, địa điểm và thông tin chính trong hội thoại, thông báo và bài nói ngắn.', N'trung cap', N'da xuat ban', N'TOEIC', 14000, N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9498743', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.6004565', 126), NULL, N'Co ban', 550, N'tu hoc', 14, 180, 1, N'da duyet');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA')
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', N'DEMO 20261212 - TOEIC: Nghe hiểu Part 1–2 căn bản', @dm_demo_id, N'Khóa học luyện nghe TOEIC Part 1–2, rèn khả năng nhận diện hành động trong tranh và phản xạ với câu hỏi ngắn, câu hỏi Wh-, Yes/No và câu hỏi lựa chọn.', N'co ban', N'da xuat ban', N'TOEIC', 12000, N'499F10BF-AA05-40E1-A512-A3289A8F854E', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9448709', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.5704581', 126), NULL, N'Co ban', 450, N'tu hoc', 12, 180, 1, N'da duyet');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4')
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', N'DEMO 20261212 - TOEIC: Nền tảng từ vựng và ngữ pháp 350+', @dm_demo_id, N'Khóa học nền tảng TOEIC 350+, củng cố từ vựng công việc, cấu trúc câu, từ loại và ngữ pháp cơ bản qua các tình huống quen thuộc.', N'co ban', N'da xuat ban', N'TOEIC', 10000, N'A7310031-9284-4AFD-82B8-E54FD0A42325', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9123727', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.6471541', 126), NULL, N'Co ban', 350, N'tu hoc', 10, 180, 1, N'da duyet');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[khoa_hoc] WHERE [id]=N'F8BC4D24-318F-44EB-9646-D03D397471C1')
  BEGIN
    INSERT dbo.[khoa_hoc] ([id], [ten_khoa_hoc], [danh_muc_id], [mo_ta], [trinh_do], [trang_thai], [loai_ky_thi], [gia], [nguoi_tao_id], [ngay_tao], [ngay_cap_nhat], [anh_dai_dien], [trinh_do_dau_vao], [diem_muc_tieu], [hinh_thuc], [thoi_luong_gio], [so_ngay_truy_cap], [hien_thi], [trang_thai_duyet]) VALUES (N'F8BC4D24-318F-44EB-9646-D03D397471C1', N'DEMO 20261212 - TOEIC: Từ vựng thương mại 700+', @dm_demo_id, N'Khóa học TOEIC mẫu tập trung vào từ vựng thương mại, công sở và dịch vụ. Học viên thực hành từ vựng về đơn hàng, vận chuyển, hóa đơn, họp hành và chăm sóc khách hàng.', N'nang cao', N'da xuat ban', N'TOEIC', 19000, N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9613398', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.3893075', 126), NULL, N'Co ban', 700, N'tu hoc', 18, 180, 1, N'da duyet');
  END;

  -- lop_hoc: 7 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'6EA00C58-A253-4D97-B2DE-01F52AD92437')
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', N'Lớp TOEIC Nền tảng 350+', N'A7310031-9284-4AFD-82B8-E54FD0A42325', 20, CAST(N'2026-12-12' AS date), CAST(N'2027-03-12' AS date), N'dang dien ra', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9264495', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.6481517', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'3F516F68-75DF-4F52-BE43-0F7FDB135754')
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'F8BC4D24-318F-44EB-9646-D03D397471C1', N'Lớp TOEIC Từ vựng thương mại 700+', N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', 20, CAST(N'2026-12-12' AS date), CAST(N'2027-03-12' AS date), N'dang dien ra', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9628449', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.4063170', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'B6FC2647-88A5-47F5-9A35-4B91F662EF14')
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', N'Lớp TOEIC Nghe Part 1–2', N'499F10BF-AA05-40E1-A512-A3289A8F854E', 20, CAST(N'2026-12-12' AS date), CAST(N'2027-03-12' AS date), N'dang dien ra', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9458684', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.5724635', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217')
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', N'Lớp TOEIC Đọc hiểu Part 6–7', N'499F10BF-AA05-40E1-A512-A3289A8F854E', 20, CAST(N'2026-12-12' AS date), CAST(N'2027-03-12' AS date), N'dang dien ra', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9593446', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.6681521', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'E2F74B48-5768-47DF-9E86-B4AE19A17939')
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', N'Lớp TOEIC Luyện đề mục tiêu 800+', N'A7310031-9284-4AFD-82B8-E54FD0A42325', 20, CAST(N'2026-12-12' AS date), CAST(N'2027-03-12' AS date), N'dang dien ra', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9658588', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.6269936', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'217C3794-247F-4095-886E-C0D035E6FCA9')
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'217C3794-247F-4095-886E-C0D035E6FCA9', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', N'Lớp TOEIC Nghe Part 3–4', N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', 20, CAST(N'2026-12-12' AS date), CAST(N'2027-03-12' AS date), N'dang dien ra', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9508705', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.6024621', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lop_hoc] WHERE [id]=N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584')
  BEGIN
    INSERT dbo.[lop_hoc] ([id], [khoa_hoc_id], [ten_lop], [giao_vien_id], [si_so_toi_da], [ngay_bat_dau], [ngay_ket_thuc], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'41A3A8EE-FF30-4136-8C94-84B592691069', N'Lớp TOEIC Ngữ pháp trọng điểm Part 5', N'A7310031-9284-4AFD-82B8-E54FD0A42325', 20, CAST(N'2026-12-12' AS date), CAST(N'2027-03-12' AS date), N'dang dien ra', CONVERT(datetime2(7), N'2026-12-12T18:49:13.9563397', 126), CONVERT(datetime2(7), N'2026-12-12T19:07:16.5343736', 126));
  END;

  -- ghi_danh: 35 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217' AND [hoc_vien_id]=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0988872', 126), N'dang hoc', 650, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0988872', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217' AND [hoc_vien_id]=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0948813', 126), N'dang hoc', 650, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0948813', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217' AND [hoc_vien_id]=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0928791', 126), N'dang hoc', 650, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0928791', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217' AND [hoc_vien_id]=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0913661', 126), N'dang hoc', 650, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0913661', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217' AND [hoc_vien_id]=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0968854', 126), N'dang hoc', 650, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0968854', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'E2F74B48-5768-47DF-9E86-B4AE19A17939' AND [hoc_vien_id]=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1173830', 126), N'dang hoc', 800, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1173830', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'E2F74B48-5768-47DF-9E86-B4AE19A17939' AND [hoc_vien_id]=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1143697', 126), N'dang hoc', 800, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1143697', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'E2F74B48-5768-47DF-9E86-B4AE19A17939' AND [hoc_vien_id]=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1133745', 126), N'dang hoc', 800, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1133745', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'E2F74B48-5768-47DF-9E86-B4AE19A17939' AND [hoc_vien_id]=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1108446', 126), N'dang hoc', 800, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1108446', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'E2F74B48-5768-47DF-9E86-B4AE19A17939' AND [hoc_vien_id]=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1153815', 126), N'dang hoc', 800, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1153815', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'6EA00C58-A253-4D97-B2DE-01F52AD92437' AND [hoc_vien_id]=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0632918', 126), N'dang hoc', 350, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0632918', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'6EA00C58-A253-4D97-B2DE-01F52AD92437' AND [hoc_vien_id]=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0597530', 126), N'dang hoc', 350, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0597530', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'6EA00C58-A253-4D97-B2DE-01F52AD92437' AND [hoc_vien_id]=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0577572', 126), N'dang hoc', 350, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0577572', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'6EA00C58-A253-4D97-B2DE-01F52AD92437' AND [hoc_vien_id]=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0285895', 126), N'dang hoc', 350, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0285895', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'6EA00C58-A253-4D97-B2DE-01F52AD92437' AND [hoc_vien_id]=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0607554', 126), N'dang hoc', 350, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0607554', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'B6FC2647-88A5-47F5-9A35-4B91F662EF14' AND [hoc_vien_id]=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0727988', 126), N'dang hoc', 450, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0727988', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'B6FC2647-88A5-47F5-9A35-4B91F662EF14' AND [hoc_vien_id]=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0682884', 126), N'dang hoc', 450, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0682884', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'B6FC2647-88A5-47F5-9A35-4B91F662EF14' AND [hoc_vien_id]=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0662949', 126), N'dang hoc', 450, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0662949', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'B6FC2647-88A5-47F5-9A35-4B91F662EF14' AND [hoc_vien_id]=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0652911', 126), N'dang hoc', 450, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0652911', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'B6FC2647-88A5-47F5-9A35-4B91F662EF14' AND [hoc_vien_id]=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0702940', 126), N'dang hoc', 450, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0702940', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'217C3794-247F-4095-886E-C0D035E6FCA9' AND [hoc_vien_id]=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'217C3794-247F-4095-886E-C0D035E6FCA9', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0808227', 126), N'dang hoc', 550, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0808227', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'217C3794-247F-4095-886E-C0D035E6FCA9' AND [hoc_vien_id]=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'217C3794-247F-4095-886E-C0D035E6FCA9', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0768185', 126), N'dang hoc', 550, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0768185', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'217C3794-247F-4095-886E-C0D035E6FCA9' AND [hoc_vien_id]=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'217C3794-247F-4095-886E-C0D035E6FCA9', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0758228', 126), N'dang hoc', 550, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0758228', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'217C3794-247F-4095-886E-C0D035E6FCA9' AND [hoc_vien_id]=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'217C3794-247F-4095-886E-C0D035E6FCA9', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0738102', 126), N'dang hoc', 550, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0738102', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'217C3794-247F-4095-886E-C0D035E6FCA9' AND [hoc_vien_id]=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'217C3794-247F-4095-886E-C0D035E6FCA9', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0788200', 126), N'dang hoc', 550, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0788200', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584' AND [hoc_vien_id]=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0903659', 126), N'dang hoc', 600, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0903659', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584' AND [hoc_vien_id]=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0863621', 126), N'dang hoc', 600, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0863621', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584' AND [hoc_vien_id]=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0843508', 126), N'dang hoc', 600, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0843508', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584' AND [hoc_vien_id]=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0823356', 126), N'dang hoc', 600, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0823356', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584' AND [hoc_vien_id]=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0883610', 126), N'dang hoc', 600, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0883610', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'3F516F68-75DF-4F52-BE43-0F7FDB135754' AND [hoc_vien_id]=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1088438', 126), N'dang hoc', 700, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1088438', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'3F516F68-75DF-4F52-BE43-0F7FDB135754' AND [hoc_vien_id]=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1048174', 126), N'dang hoc', 700, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1048174', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'3F516F68-75DF-4F52-BE43-0F7FDB135754' AND [hoc_vien_id]=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1008852', 126), N'dang hoc', 700, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1008852', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'3F516F68-75DF-4F52-BE43-0F7FDB135754' AND [hoc_vien_id]=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0998866', 126), N'dang hoc', 700, CONVERT(datetime2(7), N'2026-12-12T18:49:14.0998866', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[ghi_danh] WHERE [lop_hoc_id]=N'3F516F68-75DF-4F52-BE43-0F7FDB135754' AND [hoc_vien_id]=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8')
  BEGIN
    INSERT dbo.[ghi_danh] ([lop_hoc_id], [hoc_vien_id], [ngay_ghi_danh], [trang_thai], [diem_muc_tieu], [ngay_cap_nhat]) VALUES (N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1068430', 126), N'dang hoc', 700, CONVERT(datetime2(7), N'2026-12-12T18:49:14.1068430', 126));
  END;

  -- don_hang: 35 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'E1065D2C-B89A-4924-82B2-26DF61591DE9')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'E1065D2C-B89A-4924-82B2-26DF61591DE9', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', NULL, 20000, 0, 20000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'3946F161-712F-43CD-B2C1-314149ED0CF6')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'3946F161-712F-43CD-B2C1-314149ED0CF6', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', NULL, 12000, 0, 12000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'4347598D-3F17-4521-AAAF-7CB3BC9B1E8E')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'4347598D-3F17-4521-AAAF-7CB3BC9B1E8E', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', NULL, 16000, 0, 16000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', NULL, 18000, 0, 18000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'19B647B8-4CC9-465D-B66C-BD528E0FE407')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'19B647B8-4CC9-465D-B66C-BD528E0FE407', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', NULL, 19000, 0, 19000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'E3FB54BE-0884-44CE-B521-C30112FA1327')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'E3FB54BE-0884-44CE-B521-C30112FA1327', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', NULL, 14000, 0, 14000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', NULL, 10000, 0, 10000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'F0AEC136-278D-4E2C-8A3F-06E581BF5C27')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'F0AEC136-278D-4E2C-8A3F-06E581BF5C27', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', NULL, 20000, 0, 20000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'F878B093-ED46-4820-8ED5-237FF7B34B17')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'F878B093-ED46-4820-8ED5-237FF7B34B17', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', NULL, 10000, 0, 10000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'64D75691-4A0C-4148-BC90-2D39A6C2C7DF')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'64D75691-4A0C-4148-BC90-2D39A6C2C7DF', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', NULL, 14000, 0, 14000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'0C3C99A0-9D16-495C-9455-2FE54295B51A')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'0C3C99A0-9D16-495C-9455-2FE54295B51A', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', NULL, 18000, 0, 18000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'BDD07471-90F7-4EF3-81EA-469D1FF08C0E')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'BDD07471-90F7-4EF3-81EA-469D1FF08C0E', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', NULL, 12000, 0, 12000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'FC3F042D-C5A4-4780-AEEE-CCA67754BFAD')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'FC3F042D-C5A4-4780-AEEE-CCA67754BFAD', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', NULL, 16000, 0, 16000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'BE203107-05D0-47DE-8747-E09CC0C1AAAF')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'BE203107-05D0-47DE-8747-E09CC0C1AAAF', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', NULL, 19000, 0, 19000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'91A54D9B-759D-4E30-A038-02F7D6ADD1B3')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'91A54D9B-759D-4E30-A038-02F7D6ADD1B3', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', NULL, 19000, 0, 19000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'DE59A072-C8E2-4173-ADCE-29439A0768DE')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'DE59A072-C8E2-4173-ADCE-29439A0768DE', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', NULL, 10000, 0, 10000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'D1B09EFA-BCF0-4358-83FC-316E5493DAD4')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'D1B09EFA-BCF0-4358-83FC-316E5493DAD4', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', NULL, 16000, 0, 16000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', NULL, 20000, 0, 20000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'5D263CFE-63D4-44BB-8B9F-A4E13D778889')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'5D263CFE-63D4-44BB-8B9F-A4E13D778889', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', NULL, 14000, 0, 14000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'EE61D1A5-5069-4F03-98CA-DCDDC19D962B')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'EE61D1A5-5069-4F03-98CA-DCDDC19D962B', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', NULL, 12000, 0, 12000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'ACD41D45-1D07-41AD-B0D2-FAA7B1D14731')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'ACD41D45-1D07-41AD-B0D2-FAA7B1D14731', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', NULL, 18000, 0, 18000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'BC9A42BF-0A1F-45CB-BC67-085B845D9D0A')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'BC9A42BF-0A1F-45CB-BC67-085B845D9D0A', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', NULL, 19000, 0, 19000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'375C4838-1479-4630-A8C6-0894CA631ACF')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'375C4838-1479-4630-A8C6-0894CA631ACF', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', NULL, 14000, 0, 14000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'C795F952-7877-483E-8159-257631B3BC17')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'C795F952-7877-483E-8159-257631B3BC17', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', NULL, 10000, 0, 10000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'1875A7C9-66AD-4DA2-8293-4EAB7F195A44')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'1875A7C9-66AD-4DA2-8293-4EAB7F195A44', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', NULL, 20000, 0, 20000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'0B990524-73FD-4D24-B00C-961D31493C29')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'0B990524-73FD-4D24-B00C-961D31493C29', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', NULL, 16000, 0, 16000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'7E3E37B7-4E50-482B-9C39-D8F07EDEC986')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'7E3E37B7-4E50-482B-9C39-D8F07EDEC986', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', NULL, 18000, 0, 18000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'74FEB3EE-4FCB-406E-9C81-DAB5998F52A4')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'74FEB3EE-4FCB-406E-9C81-DAB5998F52A4', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', NULL, 12000, 0, 12000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', NULL, 14000, 0, 14000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'F892E996-A03C-4BEF-8946-332EAE5F0694')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'F892E996-A03C-4BEF-8946-332EAE5F0694', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', NULL, 16000, 0, 16000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'F613C5FB-BB4F-44CD-B05D-49CA96AB0546')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'F613C5FB-BB4F-44CD-B05D-49CA96AB0546', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', NULL, 20000, 0, 20000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'69B1EE58-5958-4600-901A-5DAD987BA9B5')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'69B1EE58-5958-4600-901A-5DAD987BA9B5', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', NULL, 18000, 0, 18000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'11EF4844-9584-412D-9A58-79207110BC78')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'11EF4844-9584-412D-9A58-79207110BC78', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', NULL, 10000, 0, 10000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'81AAD190-95CB-440C-A69F-7AD2A1E00A06')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'81AAD190-95CB-440C-A69F-7AD2A1E00A06', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', NULL, 12000, 0, 12000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[don_hang] WHERE [ma_don_hang]=N'F98B7467-388F-42E0-8335-F7D09EC316CE')
  BEGIN
    INSERT dbo.[don_hang] ([ma_don_hang], [ma_hoc_vien], [ma_giam_gia], [tong_tien], [so_tien_giam], [so_tien_phai_tra], [trang_thai], [ngay_tao], [ngay_cap_nhat]) VALUES (N'F98B7467-388F-42E0-8335-F7D09EC316CE', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', NULL, 19000, 0, 19000, N'da thanh toan', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2218012', 126), CONVERT(datetime2(7), N'2026-12-12T19:27:04.2408241', 126));
  END;

  -- chi_tiet_don_hang: 35 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'7F187C6C-84FD-4488-8430-03A27E2FC0B2')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'7F187C6C-84FD-4488-8430-03A27E2FC0B2', N'19B647B8-4CC9-465D-B66C-BD528E0FE407', N'F8BC4D24-318F-44EB-9646-D03D397471C1', 19000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'218757A6-866F-4D8B-8513-0BBC05A3EB7F')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'218757A6-866F-4D8B-8513-0BBC05A3EB7F', N'74FEB3EE-4FCB-406E-9C81-DAB5998F52A4', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', 12000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'B7389ACB-3996-4670-A226-1957EC90F322')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'B7389ACB-3996-4670-A226-1957EC90F322', N'D1B09EFA-BCF0-4358-83FC-316E5493DAD4', N'41A3A8EE-FF30-4136-8C94-84B592691069', 16000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'A0344907-4362-4B2C-8189-1B6694CC899F')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'A0344907-4362-4B2C-8189-1B6694CC899F', N'69B1EE58-5958-4600-901A-5DAD987BA9B5', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', 18000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'280C8EEB-3855-44CC-BFB6-2A2F59124C77')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'280C8EEB-3855-44CC-BFB6-2A2F59124C77', N'F878B093-ED46-4820-8ED5-237FF7B34B17', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', 10000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'2BFFA6D7-2552-4191-AE83-3555452D649F')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'2BFFA6D7-2552-4191-AE83-3555452D649F', N'3946F161-712F-43CD-B2C1-314149ED0CF6', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', 12000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'27EAD5A3-706A-43FE-827F-3741E0D935F7')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'27EAD5A3-706A-43FE-827F-3741E0D935F7', N'2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', 18000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'FD71652D-D8B7-479E-9F2C-3EC3CC17DFC4')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'FD71652D-D8B7-479E-9F2C-3EC3CC17DFC4', N'F0AEC136-278D-4E2C-8A3F-06E581BF5C27', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', 20000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'FDFB67AC-8023-4729-9A50-44881BB4D118')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'FDFB67AC-8023-4729-9A50-44881BB4D118', N'F98B7467-388F-42E0-8335-F7D09EC316CE', N'F8BC4D24-318F-44EB-9646-D03D397471C1', 19000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'82AE0975-8D4C-43D0-8599-45E3AC163B77')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'82AE0975-8D4C-43D0-8599-45E3AC163B77', N'91A54D9B-759D-4E30-A038-02F7D6ADD1B3', N'F8BC4D24-318F-44EB-9646-D03D397471C1', 19000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'1289D04D-BB0F-4336-8208-4891E58CAA6E')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'1289D04D-BB0F-4336-8208-4891E58CAA6E', N'0C3C99A0-9D16-495C-9455-2FE54295B51A', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', 18000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'C32FBA2F-12B1-414B-9D68-4C612F9EBB69')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'C32FBA2F-12B1-414B-9D68-4C612F9EBB69', N'1875A7C9-66AD-4DA2-8293-4EAB7F195A44', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', 20000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'5E5309AA-8FEB-4A81-8780-5FA1628E25F0')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'5E5309AA-8FEB-4A81-8780-5FA1628E25F0', N'DE59A072-C8E2-4173-ADCE-29439A0768DE', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', 10000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'E19202D6-A05F-461A-9A6E-616C7D2820D7')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'E19202D6-A05F-461A-9A6E-616C7D2820D7', N'5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', 14000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'4C39E3D0-1D6C-41FC-B803-7833B6D33B18')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'4C39E3D0-1D6C-41FC-B803-7833B6D33B18', N'BC9A42BF-0A1F-45CB-BC67-085B845D9D0A', N'F8BC4D24-318F-44EB-9646-D03D397471C1', 19000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'BF052D87-AE94-4814-BD28-7E02E41319C7')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'BF052D87-AE94-4814-BD28-7E02E41319C7', N'64D75691-4A0C-4148-BC90-2D39A6C2C7DF', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', 14000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'1B8C1996-3AD4-4C3A-A4D7-8B17EF201637')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'1B8C1996-3AD4-4C3A-A4D7-8B17EF201637', N'C795F952-7877-483E-8159-257631B3BC17', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', 10000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'F8EB467A-C617-443E-942D-8F2EB3ABA1E7')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'F8EB467A-C617-443E-942D-8F2EB3ABA1E7', N'7E3E37B7-4E50-482B-9C39-D8F07EDEC986', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', 18000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'5A5EFADA-F408-467B-80F3-8F726B1AE04E')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'5A5EFADA-F408-467B-80F3-8F726B1AE04E', N'E1065D2C-B89A-4924-82B2-26DF61591DE9', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', 20000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'488468D9-14B7-476B-9B03-99B36B8E05A0')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'488468D9-14B7-476B-9B03-99B36B8E05A0', N'BE203107-05D0-47DE-8747-E09CC0C1AAAF', N'F8BC4D24-318F-44EB-9646-D03D397471C1', 19000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'DDAD3C5A-2857-4F96-8199-9FA044C8241A')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'DDAD3C5A-2857-4F96-8199-9FA044C8241A', N'375C4838-1479-4630-A8C6-0894CA631ACF', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', 14000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'52D63ACF-1D19-4DAF-A017-AA0BEC4991F2')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'52D63ACF-1D19-4DAF-A017-AA0BEC4991F2', N'EE61D1A5-5069-4F03-98CA-DCDDC19D962B', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', 12000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'86117F02-B5F8-4922-A269-B62A4019570E')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'86117F02-B5F8-4922-A269-B62A4019570E', N'F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', 20000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'760CF1EF-4C57-4F6D-8A24-BE3FFD21FD59')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'760CF1EF-4C57-4F6D-8A24-BE3FFD21FD59', N'4347598D-3F17-4521-AAAF-7CB3BC9B1E8E', N'41A3A8EE-FF30-4136-8C94-84B592691069', 16000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'2A3DED5B-B803-480D-92C3-C88D2579489E')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'2A3DED5B-B803-480D-92C3-C88D2579489E', N'ACD41D45-1D07-41AD-B0D2-FAA7B1D14731', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', 18000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'63DAC479-57AD-4896-8C2D-CB40B6B5AE75')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'63DAC479-57AD-4896-8C2D-CB40B6B5AE75', N'F613C5FB-BB4F-44CD-B05D-49CA96AB0546', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', 20000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'9CA851CC-AC1B-43F4-8908-D5F65844BCE3')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'9CA851CC-AC1B-43F4-8908-D5F65844BCE3', N'11EF4844-9584-412D-9A58-79207110BC78', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', 10000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'C3ED100B-FC3E-41D1-9CC3-E3B4B9FEAF4A')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'C3ED100B-FC3E-41D1-9CC3-E3B4B9FEAF4A', N'F892E996-A03C-4BEF-8946-332EAE5F0694', N'41A3A8EE-FF30-4136-8C94-84B592691069', 16000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'FA9DDB1F-9D86-40BD-9AB0-E71484DB9FF7')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'FA9DDB1F-9D86-40BD-9AB0-E71484DB9FF7', N'BDD07471-90F7-4EF3-81EA-469D1FF08C0E', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', 12000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'45FAD81F-B11B-422D-A48F-EAF405C37A8A')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'45FAD81F-B11B-422D-A48F-EAF405C37A8A', N'FC3F042D-C5A4-4780-AEEE-CCA67754BFAD', N'41A3A8EE-FF30-4136-8C94-84B592691069', 16000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'EE1094E9-9DBA-4F34-8FA8-ED6290F5F02E')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'EE1094E9-9DBA-4F34-8FA8-ED6290F5F02E', N'0B990524-73FD-4D24-B00C-961D31493C29', N'41A3A8EE-FF30-4136-8C94-84B592691069', 16000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'B2176C44-81C7-4D66-A1D5-F6A115029800')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'B2176C44-81C7-4D66-A1D5-F6A115029800', N'81AAD190-95CB-440C-A69F-7AD2A1E00A06', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', 12000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'8937D146-891C-47DE-8BEA-F81C2D700B80')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'8937D146-891C-47DE-8BEA-F81C2D700B80', N'E3FB54BE-0884-44CE-B521-C30112FA1327', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', 14000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'C0366164-CE82-46F4-B448-FB4D9AA0BE35')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'C0366164-CE82-46F4-B448-FB4D9AA0BE35', N'3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', 10000);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[chi_tiet_don_hang] WHERE [ma_chi_tiet]=N'29266B2B-CD5A-491E-8523-FEF5C6DF0CB0')
  BEGIN
    INSERT dbo.[chi_tiet_don_hang] ([ma_chi_tiet], [ma_don_hang], [ma_khoa_hoc], [don_gia]) VALUES (N'29266B2B-CD5A-491E-8523-FEF5C6DF0CB0', N'5D263CFE-63D4-44BB-8B9F-A4E13D778889', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', 14000);
  END;

  -- thanh_toan: 35 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'84EE549E-A2ED-4B9C-9505-0280D9F81013')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'84EE549E-A2ED-4B9C-9505-0280D9F81013', N'19B647B8-4CC9-465D-B66C-BD528E0FE407', @vnpay_ma_cong, 19000, N'SAMPLE-19B647B84CC9465DB66CBD528E0FE407', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'10E643F0-2D8B-4FF0-9515-05F3F372A012')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'10E643F0-2D8B-4FF0-9515-05F3F372A012', N'11EF4844-9584-412D-9A58-79207110BC78', @vnpay_ma_cong, 10000, N'SAMPLE-11EF48449584412D9A5879207110BC78', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'CDB228B7-2295-4051-99AA-150A0790B485')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'CDB228B7-2295-4051-99AA-150A0790B485', N'3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A', @vnpay_ma_cong, 10000, N'SAMPLE-3701F56E3FA14DB8BAC6C5B45BA3314A', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'58E5E5E8-3E29-44C1-B12F-2312A5FAFD08')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'58E5E5E8-3E29-44C1-B12F-2312A5FAFD08', N'1875A7C9-66AD-4DA2-8293-4EAB7F195A44', @vnpay_ma_cong, 20000, N'SAMPLE-1875A7C966AD4DA282934EAB7F195A44', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'C698614D-9D94-4F28-9185-353DE9D4722A')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'C698614D-9D94-4F28-9185-353DE9D4722A', N'74FEB3EE-4FCB-406E-9C81-DAB5998F52A4', @vnpay_ma_cong, 12000, N'SAMPLE-74FEB3EE4FCB406E9C81DAB5998F52A4', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'B1471B14-95D8-4464-AE44-3A8156A3BEFF')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'B1471B14-95D8-4464-AE44-3A8156A3BEFF', N'BC9A42BF-0A1F-45CB-BC67-085B845D9D0A', @vnpay_ma_cong, 19000, N'SAMPLE-BC9A42BF0A1F45CBBC67085B845D9D0A', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'2BB5A63A-80FE-4244-BE20-3FC2AAAE0D44')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'2BB5A63A-80FE-4244-BE20-3FC2AAAE0D44', N'0C3C99A0-9D16-495C-9455-2FE54295B51A', @vnpay_ma_cong, 18000, N'SAMPLE-0C3C99A09D16495C94552FE54295B51A', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'93A9D241-7664-4706-9DA5-420FF0C82F5E')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'93A9D241-7664-4706-9DA5-420FF0C82F5E', N'F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5', @vnpay_ma_cong, 20000, N'SAMPLE-F9102CF639DB4ADA92BF87B5F1A4CFF5', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'AC6B0A33-EB98-4B38-B774-424011EC3079')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'AC6B0A33-EB98-4B38-B774-424011EC3079', N'DE59A072-C8E2-4173-ADCE-29439A0768DE', @vnpay_ma_cong, 10000, N'SAMPLE-DE59A072C8E24173ADCE29439A0768DE', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'1ED4F3B4-C473-461D-9A9E-444BBF74C1A2')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'1ED4F3B4-C473-461D-9A9E-444BBF74C1A2', N'2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B', @vnpay_ma_cong, 18000, N'SAMPLE-2CF29714E3F648B8BD609ED0CFE20F5B', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'EF4DB9D3-DAB8-4ECF-B994-473F488E1851')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'EF4DB9D3-DAB8-4ECF-B994-473F488E1851', N'F613C5FB-BB4F-44CD-B05D-49CA96AB0546', @vnpay_ma_cong, 20000, N'SAMPLE-F613C5FBBB4F44CDB05D49CA96AB0546', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'F1036F74-9D5E-4661-A770-4F99DCF95A96')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'F1036F74-9D5E-4661-A770-4F99DCF95A96', N'BE203107-05D0-47DE-8747-E09CC0C1AAAF', @vnpay_ma_cong, 19000, N'SAMPLE-BE20310705D047DE8747E09CC0C1AAAF', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'1CBFCA3B-C9D2-476F-8D33-5BB0E22AF235')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'1CBFCA3B-C9D2-476F-8D33-5BB0E22AF235', N'5D263CFE-63D4-44BB-8B9F-A4E13D778889', @vnpay_ma_cong, 14000, N'SAMPLE-5D263CFE63D444BB8B9FA4E13D778889', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'33DDF71F-52BA-476A-8D4C-5F75892618C2')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'33DDF71F-52BA-476A-8D4C-5F75892618C2', N'F892E996-A03C-4BEF-8946-332EAE5F0694', @vnpay_ma_cong, 16000, N'SAMPLE-F892E996A03C4BEF8946332EAE5F0694', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'3773436F-C365-4162-BAAC-60B91AE7F20B')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'3773436F-C365-4162-BAAC-60B91AE7F20B', N'91A54D9B-759D-4E30-A038-02F7D6ADD1B3', @vnpay_ma_cong, 19000, N'SAMPLE-91A54D9B759D4E30A03802F7D6ADD1B3', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'7DF7F74F-B906-4747-8FD7-625E01A8D663')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'7DF7F74F-B906-4747-8FD7-625E01A8D663', N'64D75691-4A0C-4148-BC90-2D39A6C2C7DF', @vnpay_ma_cong, 14000, N'SAMPLE-64D756914A0C4148BC902D39A6C2C7DF', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'3D90CEBA-070F-41EE-9B95-62B86B865B13')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'3D90CEBA-070F-41EE-9B95-62B86B865B13', N'7E3E37B7-4E50-482B-9C39-D8F07EDEC986', @vnpay_ma_cong, 18000, N'SAMPLE-7E3E37B74E50482B9C39D8F07EDEC986', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'735FD08A-1E1E-4700-B060-64CD0576CD77')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'735FD08A-1E1E-4700-B060-64CD0576CD77', N'E3FB54BE-0884-44CE-B521-C30112FA1327', @vnpay_ma_cong, 14000, N'SAMPLE-E3FB54BE088444CEB521C30112FA1327', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'05633783-1DEB-43C2-83F2-685A267A0224')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'05633783-1DEB-43C2-83F2-685A267A0224', N'3946F161-712F-43CD-B2C1-314149ED0CF6', @vnpay_ma_cong, 12000, N'SAMPLE-3946F161712F43CDB2C1314149ED0CF6', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'0174FDE8-6CD1-43E3-93C6-697B08CFD25C')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'0174FDE8-6CD1-43E3-93C6-697B08CFD25C', N'FC3F042D-C5A4-4780-AEEE-CCA67754BFAD', @vnpay_ma_cong, 16000, N'SAMPLE-FC3F042DC5A44780AEEECCA67754BFAD', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'5CFE2C7C-90DA-4F04-B85D-6C1C1E91020A')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'5CFE2C7C-90DA-4F04-B85D-6C1C1E91020A', N'81AAD190-95CB-440C-A69F-7AD2A1E00A06', @vnpay_ma_cong, 12000, N'SAMPLE-81AAD19095CB440CA69F7AD2A1E00A06', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'90C1CBBD-FD6C-49D0-BBDE-7E31C653C08C')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'90C1CBBD-FD6C-49D0-BBDE-7E31C653C08C', N'EE61D1A5-5069-4F03-98CA-DCDDC19D962B', @vnpay_ma_cong, 12000, N'SAMPLE-EE61D1A550694F0398CADCDDC19D962B', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'25D16DD3-4F5E-4745-9777-873059CDF23E')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'25D16DD3-4F5E-4745-9777-873059CDF23E', N'0B990524-73FD-4D24-B00C-961D31493C29', @vnpay_ma_cong, 16000, N'SAMPLE-0B99052473FD4D24B00C961D31493C29', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'FE468057-9A07-4EBE-B332-9BD908A1FC2D')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'FE468057-9A07-4EBE-B332-9BD908A1FC2D', N'C795F952-7877-483E-8159-257631B3BC17', @vnpay_ma_cong, 10000, N'SAMPLE-C795F9527877483E8159257631B3BC17', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'9B48C1E0-0F15-4EB6-B1D6-B2625F326EBA')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'9B48C1E0-0F15-4EB6-B1D6-B2625F326EBA', N'ACD41D45-1D07-41AD-B0D2-FAA7B1D14731', @vnpay_ma_cong, 18000, N'SAMPLE-ACD41D451D0741ADB0D2FAA7B1D14731', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'7DBFC045-9FA4-47F4-BDAF-D00A26E8771B')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'7DBFC045-9FA4-47F4-BDAF-D00A26E8771B', N'D1B09EFA-BCF0-4358-83FC-316E5493DAD4', @vnpay_ma_cong, 16000, N'SAMPLE-D1B09EFABCF0435883FC316E5493DAD4', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'099BD655-F029-48CE-89FD-D1B423DE2817')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'099BD655-F029-48CE-89FD-D1B423DE2817', N'E1065D2C-B89A-4924-82B2-26DF61591DE9', @vnpay_ma_cong, 20000, N'SAMPLE-E1065D2CB89A492482B226DF61591DE9', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'F44438B8-E138-4145-B825-D54084DFE654')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'F44438B8-E138-4145-B825-D54084DFE654', N'F98B7467-388F-42E0-8335-F7D09EC316CE', @vnpay_ma_cong, 19000, N'SAMPLE-F98B7467388F42E08335F7D09EC316CE', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'1C521C56-63B2-49CC-8E1B-DD4BEA653EF7')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'1C521C56-63B2-49CC-8E1B-DD4BEA653EF7', N'5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4', @vnpay_ma_cong, 14000, N'SAMPLE-5F164ED705C04F8E9F0216EDCEF8C6A4', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'0FDB8CDC-3FCA-46DC-A46C-E9F2C81C62EF')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'0FDB8CDC-3FCA-46DC-A46C-E9F2C81C62EF', N'4347598D-3F17-4521-AAAF-7CB3BC9B1E8E', @vnpay_ma_cong, 16000, N'SAMPLE-4347598D3F174521AAAF7CB3BC9B1E8E', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'67DCA0CC-7280-42B3-86B3-EB5F0F30EEAA')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'67DCA0CC-7280-42B3-86B3-EB5F0F30EEAA', N'375C4838-1479-4630-A8C6-0894CA631ACF', @vnpay_ma_cong, 14000, N'SAMPLE-375C483814794630A8C60894CA631ACF', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'EA78A9E6-BD29-4B2C-97DF-EE6757708A5A')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'EA78A9E6-BD29-4B2C-97DF-EE6757708A5A', N'BDD07471-90F7-4EF3-81EA-469D1FF08C0E', @vnpay_ma_cong, 12000, N'SAMPLE-BDD0747190F74EF381EA469D1FF08C0E', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'EFB0012D-5846-46C4-908A-EF20FCB04687')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'EFB0012D-5846-46C4-908A-EF20FCB04687', N'69B1EE58-5958-4600-901A-5DAD987BA9B5', @vnpay_ma_cong, 18000, N'SAMPLE-69B1EE5859584600901A5DAD987BA9B5', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'004A7DF1-F2D5-484D-B3A5-F669F0A9BB65')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'004A7DF1-F2D5-484D-B3A5-F669F0A9BB65', N'F0AEC136-278D-4E2C-8A3F-06E581BF5C27', @vnpay_ma_cong, 20000, N'SAMPLE-F0AEC136278D4E2C8A3F06E581BF5C27', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[thanh_toan] WHERE [ma_thanh_toan]=N'A82F6551-BE2A-4722-AC4B-FECE8456E56F')
  BEGIN
    INSERT dbo.[thanh_toan] ([ma_thanh_toan], [ma_don_hang], [ma_cong], [so_tien], [ma_giao_dich_cong], [trang_thai], [thoi_gian_tao], [ma_admin_xac_nhan], [thoi_gian_xac_nhan]) VALUES (N'A82F6551-BE2A-4722-AC4B-FECE8456E56F', N'F878B093-ED46-4820-8ED5-237FF7B34B17', @vnpay_ma_cong, 10000, N'SAMPLE-F878B093ED4648208ED5237FF7B34B17', N'thanh cong', CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126), NULL, CONVERT(datetime2(7), N'2026-12-12T19:27:04.2538108', 126));
  END;

  -- lich_hoc: 21 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'A7C8101E-62A6-4973-A611-001F3CD45A4F')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'A7C8101E-62A6-4973-A611-001F3CD45A4F', N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-19' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-03', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'D6175B30-CFBC-4C45-9AF8-0363A69C4292')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'D6175B30-CFBC-4C45-9AF8-0363A69C4292', N'217C3794-247F-4095-886E-C0D035E6FCA9', N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', CAST(N'2026-12-19' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-05', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'FC807487-4D84-48F8-9669-19CBD3C5243D')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'FC807487-4D84-48F8-9669-19CBD3C5243D', N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-12' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-02', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'307AF86E-9718-406A-A032-24879CE9DF40')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'307AF86E-9718-406A-A032-24879CE9DF40', N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', CAST(N'2026-12-19' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-07', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'38A2C629-3C74-40DB-89CC-343576574B56')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'38A2C629-3C74-40DB-89CC-343576574B56', N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'499F10BF-AA05-40E1-A512-A3289A8F854E', CAST(N'2026-12-26' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-04', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'8D7AA613-4267-453A-A417-37D34D1D78FD')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'8D7AA613-4267-453A-A417-37D34D1D78FD', N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', CAST(N'2026-12-26' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-07', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'D699E566-92EC-4339-BBB4-448A2E36A2F4')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'D699E566-92EC-4339-BBB4-448A2E36A2F4', N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-19' AS date), CAST(N'14:00:00' AS time(7)), CAST(N'15:30:00' AS time(7)), N'P.DEMO-06', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'366FE8DA-037E-48C1-ADE4-44CC2F290B24')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'366FE8DA-037E-48C1-ADE4-44CC2F290B24', N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-12' AS date), CAST(N'14:00:00' AS time(7)), CAST(N'15:30:00' AS time(7)), N'P.DEMO-06', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'5C6AF7EC-00C7-435C-B872-4798A741523F')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'5C6AF7EC-00C7-435C-B872-4798A741523F', N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'499F10BF-AA05-40E1-A512-A3289A8F854E', CAST(N'2026-12-12' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-01', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'DC59DB29-4C85-4B8E-8032-53396635F0C6')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'DC59DB29-4C85-4B8E-8032-53396635F0C6', N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-19' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-02', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'5080D358-4F6F-4DA6-9461-6F1FC598ADC3')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'5080D358-4F6F-4DA6-9461-6F1FC598ADC3', N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'499F10BF-AA05-40E1-A512-A3289A8F854E', CAST(N'2026-12-19' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-04', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'ACA1BD3D-2939-4974-8CB5-72B3C8F38E83')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'ACA1BD3D-2939-4974-8CB5-72B3C8F38E83', N'E2F74B48-5768-47DF-9E86-B4AE19A17939', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-26' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-02', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'8676FC7D-E84B-4F10-B7DF-8518B1788F0F')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'8676FC7D-E84B-4F10-B7DF-8518B1788F0F', N'3F516F68-75DF-4F52-BE43-0F7FDB135754', N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', CAST(N'2026-12-12' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-07', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'12E98441-3F84-4FAA-920F-A15AA87F8696')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'12E98441-3F84-4FAA-920F-A15AA87F8696', N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-26' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-03', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE', N'217C3794-247F-4095-886E-C0D035E6FCA9', N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', CAST(N'2026-12-12' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-05', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'9406B214-772C-478B-B907-B299BA5534AA')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'9406B214-772C-478B-B907-B299BA5534AA', N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'499F10BF-AA05-40E1-A512-A3289A8F854E', CAST(N'2026-12-26' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-01', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6', N'6EA00C58-A253-4D97-B2DE-01F52AD92437', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-12' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-03', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'79860690-61F7-4A56-B908-DB0CC8761513')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'79860690-61F7-4A56-B908-DB0CC8761513', N'8E0068CF-C5A0-4FF5-9EF4-D88768C6C584', N'A7310031-9284-4AFD-82B8-E54FD0A42325', CAST(N'2026-12-26' AS date), CAST(N'14:00:00' AS time(7)), CAST(N'15:30:00' AS time(7)), N'P.DEMO-06', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'5DA0B351-ACFA-4F7D-BB8B-E5D49153A21A')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'5DA0B351-ACFA-4F7D-BB8B-E5D49153A21A', N'5776CBDE-1C3E-42C0-BA1B-95C86F0A5217', N'499F10BF-AA05-40E1-A512-A3289A8F854E', CAST(N'2026-12-19' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-01', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'3EAF2D53-3DDD-4432-867A-EC3E18543E0F')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'3EAF2D53-3DDD-4432-867A-EC3E18543E0F', N'B6FC2647-88A5-47F5-9A35-4B91F662EF14', N'499F10BF-AA05-40E1-A512-A3289A8F854E', CAST(N'2026-12-12' AS date), CAST(N'11:00:00' AS time(7)), CAST(N'12:30:00' AS time(7)), N'P.DEMO-04', NULL);
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[lich_hoc] WHERE [id]=N'17020C60-063E-426E-B3F4-FBF05471AED8')
  BEGIN
    INSERT dbo.[lich_hoc] ([id], [lop_hoc_id], [giao_vien_id], [ngay_hoc], [gio_bat_dau], [gio_ket_thuc], [phong_hoc], [duong_link_online]) VALUES (N'17020C60-063E-426E-B3F4-FBF05471AED8', N'217C3794-247F-4095-886E-C0D035E6FCA9', N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC', CAST(N'2026-12-26' AS date), CAST(N'08:00:00' AS time(7)), CAST(N'09:30:00' AS time(7)), N'P.DEMO-05', NULL);
  END;

  -- diem_danh: 35 rows
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'9E2EFAB8-DE58-427E-876E-51C8452A2E6D')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'9E2EFAB8-DE58-427E-876E-51C8452A2E6D', N'5C6AF7EC-00C7-435C-B872-4798A741523F', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'B44A64AE-2E85-4107-9479-DE8D2D5DF91A')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'B44A64AE-2E85-4107-9479-DE8D2D5DF91A', N'5C6AF7EC-00C7-435C-B872-4798A741523F', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'8D698B69-4FBE-4914-9C2F-961382320DF6')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'8D698B69-4FBE-4914-9C2F-961382320DF6', N'5C6AF7EC-00C7-435C-B872-4798A741523F', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'di tre', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'9EEBEC49-7A4A-422B-9330-56B7391249D7')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'9EEBEC49-7A4A-422B-9330-56B7391249D7', N'5C6AF7EC-00C7-435C-B872-4798A741523F', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'vang mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'7B6EEB1A-2DAB-420B-9BE2-F1F03DA11001')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'7B6EEB1A-2DAB-420B-9BE2-F1F03DA11001', N'5C6AF7EC-00C7-435C-B872-4798A741523F', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'FF339453-0E8C-4F95-9E1E-CF6601D03DE4')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'FF339453-0E8C-4F95-9E1E-CF6601D03DE4', N'FC807487-4D84-48F8-9669-19CBD3C5243D', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'684A4486-A9CA-4C10-AA16-2D6730E056F6')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'684A4486-A9CA-4C10-AA16-2D6730E056F6', N'FC807487-4D84-48F8-9669-19CBD3C5243D', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'D6B29111-F2A7-4696-A47F-048BBFC34BBF')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'D6B29111-F2A7-4696-A47F-048BBFC34BBF', N'FC807487-4D84-48F8-9669-19CBD3C5243D', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'di tre', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'9A0B327C-F3B8-4854-82AF-CAFDCAD5ECF6')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'9A0B327C-F3B8-4854-82AF-CAFDCAD5ECF6', N'FC807487-4D84-48F8-9669-19CBD3C5243D', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'vang mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'76B76932-E348-430F-846A-2AB0DE20D0BC')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'76B76932-E348-430F-846A-2AB0DE20D0BC', N'FC807487-4D84-48F8-9669-19CBD3C5243D', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'C876C839-E3B1-44D9-8921-478DDE48960E')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'C876C839-E3B1-44D9-8921-478DDE48960E', N'C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'07D917E4-0FAE-4EA6-B913-F7919FF6A3D5')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'07D917E4-0FAE-4EA6-B913-F7919FF6A3D5', N'C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'D6FD1A08-2F81-4D80-B954-5CF20F94E5A1')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'D6FD1A08-2F81-4D80-B954-5CF20F94E5A1', N'C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'di tre', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'E850B35E-5C9E-4B1F-B393-4332841BDFA5')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'E850B35E-5C9E-4B1F-B393-4332841BDFA5', N'C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'vang mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'6DC4086A-7CDB-4EAE-B247-3D095234D550')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'6DC4086A-7CDB-4EAE-B247-3D095234D550', N'C8DF9769-E0E4-447D-AFB8-BAC4CF6658F6', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'9D320B84-89C3-40B9-9C0E-F84FEA8A6018')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'9D320B84-89C3-40B9-9C0E-F84FEA8A6018', N'3EAF2D53-3DDD-4432-867A-EC3E18543E0F', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'76838E56-3F0A-4EE4-8230-3A26D72B0AC3')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'76838E56-3F0A-4EE4-8230-3A26D72B0AC3', N'3EAF2D53-3DDD-4432-867A-EC3E18543E0F', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'77DA26EF-6DDF-4861-97A2-ECC38158FF4E')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'77DA26EF-6DDF-4861-97A2-ECC38158FF4E', N'3EAF2D53-3DDD-4432-867A-EC3E18543E0F', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'di tre', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'F9A5B44C-14BA-4219-9608-987DF082660E')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'F9A5B44C-14BA-4219-9608-987DF082660E', N'3EAF2D53-3DDD-4432-867A-EC3E18543E0F', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'vang mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'57517D8B-ABF1-4FB9-A1F6-ECC37232007B')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'57517D8B-ABF1-4FB9-A1F6-ECC37232007B', N'3EAF2D53-3DDD-4432-867A-EC3E18543E0F', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'499F10BF-AA05-40E1-A512-A3289A8F854E');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'4C65D60B-533F-4894-9BB7-3724B86FAE7D')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'4C65D60B-533F-4894-9BB7-3724B86FAE7D', N'D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'1CF3E92B-A757-40A1-BF2C-AD81F66BFED9')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'1CF3E92B-A757-40A1-BF2C-AD81F66BFED9', N'D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'4FAE5707-9354-43D8-A3A8-A3F473893714')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'4FAE5707-9354-43D8-A3A8-A3F473893714', N'D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'di tre', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'A558EB41-954D-4C15-A966-43C5D9C6B361')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'A558EB41-954D-4C15-A966-43C5D9C6B361', N'D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'vang mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'B1486449-7382-490F-BA9A-228431619138')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'B1486449-7382-490F-BA9A-228431619138', N'D1C2CA27-27A7-4C1F-9854-ADEC1F06B7FE', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'42645A8A-87DF-4925-88E4-45F730EE62CE')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'42645A8A-87DF-4925-88E4-45F730EE62CE', N'366FE8DA-037E-48C1-ADE4-44CC2F290B24', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'6D695F67-87F7-44E9-9DCC-40582B9E2CF4')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'6D695F67-87F7-44E9-9DCC-40582B9E2CF4', N'366FE8DA-037E-48C1-ADE4-44CC2F290B24', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'90E989A5-7A82-4ADE-85C5-DB785C4B0F07')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'90E989A5-7A82-4ADE-85C5-DB785C4B0F07', N'366FE8DA-037E-48C1-ADE4-44CC2F290B24', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'di tre', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'E7E98C47-6262-4505-BA4E-90220C57D704')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'E7E98C47-6262-4505-BA4E-90220C57D704', N'366FE8DA-037E-48C1-ADE4-44CC2F290B24', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'vang mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'001DF56C-5C5E-419C-886F-CDB03666ABA3')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'001DF56C-5C5E-419C-886F-CDB03666ABA3', N'366FE8DA-037E-48C1-ADE4-44CC2F290B24', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'A7310031-9284-4AFD-82B8-E54FD0A42325');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'C60B5073-7C04-4327-A039-42A7875CD97B')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'C60B5073-7C04-4327-A039-42A7875CD97B', N'8676FC7D-E84B-4F10-B7DF-8518B1788F0F', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'C50A9B4F-9EE0-49B8-B199-5196EC7AC50C')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'C50A9B4F-9EE0-49B8-B199-5196EC7AC50C', N'8676FC7D-E84B-4F10-B7DF-8518B1788F0F', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'4E5C7315-263F-4ACC-8DA7-47CA372D9486')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'4E5C7315-263F-4ACC-8DA7-47CA372D9486', N'8676FC7D-E84B-4F10-B7DF-8518B1788F0F', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'di tre', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'E857F75B-C474-4805-A1FA-3824AE042700')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'E857F75B-C474-4805-A1FA-3824AE042700', N'8676FC7D-E84B-4F10-B7DF-8518B1788F0F', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'vang mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;
  IF NOT EXISTS (SELECT 1 FROM dbo.[diem_danh] WHERE [id]=N'4F929EBA-A2F9-46C1-B98E-CB72E1800979')
  BEGIN
    INSERT dbo.[diem_danh] ([id], [lich_hoc_id], [hoc_vien_id], [trang_thai], [thoi_gian_diem_danh], [nguoi_diem_danh_id]) VALUES (N'4F929EBA-A2F9-46C1-B98E-CB72E1800979', N'8676FC7D-E84B-4F10-B7DF-8518B1788F0F', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'co mat', CONVERT(datetime2(7), N'2026-12-12T19:51:46.0332915', 126), N'9EDDEFF0-F76C-4FF8-8523-7902A10573BC');
  END;

  -- Apply the requested demo passwords by email and role.
  UPDATE dbo.nguoi_dung SET mat_khau_hash=N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS' WHERE email=N'hv.demo.20261212.05@example.invalid' AND vai_tro=N'hoc vien';
  IF @@ROWCOUNT <> 1 THROW 51000, 'Expected one demo learner account.', 1;
  UPDATE dbo.nguoi_dung SET mat_khau_hash=N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS' WHERE email=N'hv.demo.20261212.03@example.invalid' AND vai_tro=N'hoc vien';
  IF @@ROWCOUNT <> 1 THROW 51000, 'Expected one demo learner account.', 1;
  UPDATE dbo.nguoi_dung SET mat_khau_hash=N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS' WHERE email=N'hv.demo.20261212.02@example.invalid' AND vai_tro=N'hoc vien';
  IF @@ROWCOUNT <> 1 THROW 51000, 'Expected one demo learner account.', 1;
  UPDATE dbo.nguoi_dung SET mat_khau_hash=N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS' WHERE email=N'hv.demo.20261212.01@example.invalid' AND vai_tro=N'hoc vien';
  IF @@ROWCOUNT <> 1 THROW 51000, 'Expected one demo learner account.', 1;
  UPDATE dbo.nguoi_dung SET mat_khau_hash=N'$2b$12$3wPhgjnSw9HsxQ89pFxqnO.9cRuMeRox1eqW8Au5W.xStW9VimroS' WHERE email=N'hv.demo.20261212.04@example.invalid' AND vai_tro=N'hoc vien';
  IF @@ROWCOUNT <> 1 THROW 51000, 'Expected one demo learner account.', 1;
  UPDATE dbo.nguoi_dung SET mat_khau_hash=N'$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC' WHERE email=N'gv.demo.20261212.03@example.invalid' AND vai_tro=N'giang vien';
  IF @@ROWCOUNT <> 1 THROW 51000, 'Expected one demo teacher account.', 1;
  UPDATE dbo.nguoi_dung SET mat_khau_hash=N'$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC' WHERE email=N'gv.demo.20261212.02@example.invalid' AND vai_tro=N'giang vien';
  IF @@ROWCOUNT <> 1 THROW 51000, 'Expected one demo teacher account.', 1;
  UPDATE dbo.nguoi_dung SET mat_khau_hash=N'$2b$12$9Jr8Wtcmo9i0mA6vHlwuPeAyBax9rXGXBwDWVWDKN9KoXD6rR40UC' WHERE email=N'gv.demo.20261212.01@example.invalid' AND vai_tro=N'giang vien';
  IF @@ROWCOUNT <> 1 THROW 51000, 'Expected one demo teacher account.', 1;

  -- Link existing sample course enrollments to the matching sample orders.
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'E3FB54BE-0884-44CE-B521-C30112FA1327' WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'1A7EA04E-2D2B-4797-AD2A-234A0A165864', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', N'E3FB54BE-0884-44CE-B521-C30112FA1327', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0798217', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0798217', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'7E3E37B7-4E50-482B-9C39-D8F07EDEC986' WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'4E310A28-2FD6-45E2-AA7C-2377062C76E1', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', N'7E3E37B7-4E50-482B-9C39-D8F07EDEC986', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0913661', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0913661', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'81AAD190-95CB-440C-A69F-7AD2A1E00A06' WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'9396F5B0-C835-4FAD-A828-24C54934A19A', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', N'81AAD190-95CB-440C-A69F-7AD2A1E00A06', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0692885', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0692885', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'69B1EE58-5958-4600-901A-5DAD987BA9B5' WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'2DDFB007-8347-4B0C-B70F-4557900FE0CA', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', N'69B1EE58-5958-4600-901A-5DAD987BA9B5', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0958803', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0958803', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'4347598D-3F17-4521-AAAF-7CB3BC9B1E8E' WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'CA89C179-148F-4226-85D5-4AFC2926B52B', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'41A3A8EE-FF30-4136-8C94-84B592691069', N'4347598D-3F17-4521-AAAF-7CB3BC9B1E8E', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0893606', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0893606', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'64D75691-4A0C-4148-BC90-2D39A6C2C7DF' WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'BE0E6913-B084-44DA-94A3-5A8A1444BA4E', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', N'64D75691-4A0C-4148-BC90-2D39A6C2C7DF', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0768185', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0768185', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'DE59A072-C8E2-4173-ADCE-29439A0768DE' WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'8724A5A4-2268-4A38-8455-5CADD46A58C7', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', N'DE59A072-C8E2-4173-ADCE-29439A0768DE', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0577572', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0577572', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'EE61D1A5-5069-4F03-98CA-DCDDC19D962B' WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'65B2DE04-1EAA-46A3-AAC3-5F374538D27D', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', N'EE61D1A5-5069-4F03-98CA-DCDDC19D962B', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0652911', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0652911', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'D1B09EFA-BCF0-4358-83FC-316E5493DAD4' WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'99633CFA-7C99-4669-A470-6EC5F9F44ED0', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'41A3A8EE-FF30-4136-8C94-84B592691069', N'D1B09EFA-BCF0-4358-83FC-316E5493DAD4', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0833482', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0833482', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'0B990524-73FD-4D24-B00C-961D31493C29' WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'5F5739AA-5536-474E-B5CE-78508BD2A366', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'41A3A8EE-FF30-4136-8C94-84B592691069', N'0B990524-73FD-4D24-B00C-961D31493C29', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0808227', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0808227', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B' WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'F7DBD56E-4A83-49B4-B149-7F584668EF3F', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', N'2CF29714-E3F6-48B8-BD60-9ED0CFE20F5B', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0978854', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0978854', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'E1065D2C-B89A-4924-82B2-26DF61591DE9' WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'01FE5C61-17AE-42A5-AE7E-8931AF517858', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', N'E1065D2C-B89A-4924-82B2-26DF61591DE9', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1163823', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1163823', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'5D263CFE-63D4-44BB-8B9F-A4E13D778889' WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'2DA40ADC-8EED-43A7-985D-90811667BC6A', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', N'5D263CFE-63D4-44BB-8B9F-A4E13D778889', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0748181', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0748181', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'375C4838-1479-4630-A8C6-0894CA631ACF' WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'71334852-5886-4D6C-BFD3-99DB885C6049', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', N'375C4838-1479-4630-A8C6-0894CA631ACF', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0738102', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0738102', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A' WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'4F154035-C303-4189-ADDB-9E7ADCFB283E', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', N'3701F56E-3FA1-4DB8-BAC6-C5B45BA3314A', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0622756', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0622756', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'FC3F042D-C5A4-4780-AEEE-CCA67754BFAD' WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'AB4FDFD1-4862-48EB-A52C-AC030115B659', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'41A3A8EE-FF30-4136-8C94-84B592691069', N'FC3F042D-C5A4-4780-AEEE-CCA67754BFAD', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0853606', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0853606', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'F613C5FB-BB4F-44CD-B05D-49CA96AB0546' WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'B199483B-C226-4F10-B24D-AD922913786F', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', N'F613C5FB-BB4F-44CD-B05D-49CA96AB0546', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1153815', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1153815', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'1875A7C9-66AD-4DA2-8293-4EAB7F195A44' WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'1A8F7CC7-ED9D-497B-842D-B2B0DECA9F72', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', N'1875A7C9-66AD-4DA2-8293-4EAB7F195A44', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1108446', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1108446', 126), N'hoan thanh');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'BE203107-05D0-47DE-8747-E09CC0C1AAAF' WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'AE209149-6E4F-400F-8CD4-B35324ACF262', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'F8BC4D24-318F-44EB-9646-D03D397471C1', N'BE203107-05D0-47DE-8747-E09CC0C1AAAF', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1034057', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1034057', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'C795F952-7877-483E-8159-257631B3BC17' WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'AB3326CF-E06C-429C-93CC-BED84F504E92', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', N'C795F952-7877-483E-8159-257631B3BC17', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0210434', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0210434', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'F98B7467-388F-42E0-8335-F7D09EC316CE' WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'ECD8792A-9808-443F-ACB0-BF132D2DD3D5', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'F8BC4D24-318F-44EB-9646-D03D397471C1', N'F98B7467-388F-42E0-8335-F7D09EC316CE', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1058302', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1058302', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'F892E996-A03C-4BEF-8946-332EAE5F0694' WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'41A3A8EE-FF30-4136-8C94-84B592691069';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'54691683-FAF8-424A-B8A7-C0C796A7BF07', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'41A3A8EE-FF30-4136-8C94-84B592691069', N'F892E996-A03C-4BEF-8946-332EAE5F0694', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0873611', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0873611', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4' WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'995A9BE2-7673-4DEF-866B-C15B22F6B61F', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'2B5CC664-344F-4EC9-A4A9-A8AEA1901563', N'5F164ED7-05C0-4F8E-9F02-16EDCEF8C6A4', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0788200', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0788200', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'91A54D9B-759D-4E30-A038-02F7D6ADD1B3' WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'E1E3ADF1-652F-4697-BA02-CD7F3A9EC096', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'F8BC4D24-318F-44EB-9646-D03D397471C1', N'91A54D9B-759D-4E30-A038-02F7D6ADD1B3', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1008852', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1008852', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5' WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'CA630B56-D884-4B09-9EE8-D23506A503E5', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', N'F9102CF6-39DB-4ADA-92BF-87B5F1A4CFF5', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1123561', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1123561', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'0C3C99A0-9D16-495C-9455-2FE54295B51A' WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'6B95CA82-65DE-461A-9833-D66617D3C17E', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', N'0C3C99A0-9D16-495C-9455-2FE54295B51A', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0938835', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0938835', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'3946F161-712F-43CD-B2C1-314149ED0CF6' WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'8D96E9A7-6AE0-47BE-A772-E4A79C300FEA', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', N'3946F161-712F-43CD-B2C1-314149ED0CF6', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0712902', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0712902', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'74FEB3EE-4FCB-406E-9C81-DAB5998F52A4' WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'F7FED626-8F89-415C-A7A1-E69913255046', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', N'74FEB3EE-4FCB-406E-9C81-DAB5998F52A4', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0642983', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0642983', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'F0AEC136-278D-4E2C-8A3F-06E581BF5C27' WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'22ABE723-5811-4616-9E9D-E69951957F2A', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'4ADE7933-81CA-42A7-BE7D-09269B3C7A10', N'F0AEC136-278D-4E2C-8A3F-06E581BF5C27', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1133745', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1133745', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'19B647B8-4CC9-465D-B66C-BD528E0FE407' WHERE ma_hoc_vien=N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'96808CA6-8D00-42F7-9E12-EBA4CF69D5CD', N'B25C8ACA-F2F3-4849-ADD4-3DFED73F5F04', N'F8BC4D24-318F-44EB-9646-D03D397471C1', N'19B647B8-4CC9-465D-B66C-BD528E0FE407', CONVERT(datetime2(7), N'2026-12-12T18:49:14.1068430', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.1068430', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'11EF4844-9584-412D-9A58-79207110BC78' WHERE ma_hoc_vien=N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'87875FCE-AAF1-40E5-8779-F059EAB74AAA', N'FB5B0E2C-1BEF-4FAC-81FC-E20EFE5709F8', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', N'11EF4844-9584-412D-9A58-79207110BC78', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0607554', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0607554', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'ACD41D45-1D07-41AD-B0D2-FAA7B1D14731' WHERE ma_hoc_vien=N'2E767CC7-2973-4664-8D60-A180E2F6C9C1' AND ma_khoa_hoc=N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'859B0928-7F76-4E03-8627-F2036F8DD488', N'2E767CC7-2973-4664-8D60-A180E2F6C9C1', N'CA1CC288-BF58-4B5F-937A-584BC9A21CBB', N'ACD41D45-1D07-41AD-B0D2-FAA7B1D14731', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0923641', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0923641', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'BDD07471-90F7-4EF3-81EA-469D1FF08C0E' WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'11727077-0394-45E4-BA41-F222F0EB0464', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'383AFA60-8DCF-4F34-9A88-A926F8CA6EDA', N'BDD07471-90F7-4EF3-81EA-469D1FF08C0E', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0672939', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0672939', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'BC9A42BF-0A1F-45CB-BC67-085B845D9D0A' WHERE ma_hoc_vien=N'1FCB9141-2560-45B0-9C64-C4D67CB0D240' AND ma_khoa_hoc=N'F8BC4D24-318F-44EB-9646-D03D397471C1';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'BDE33D26-52D6-4026-A045-F7346728F54A', N'1FCB9141-2560-45B0-9C64-C4D67CB0D240', N'F8BC4D24-318F-44EB-9646-D03D397471C1', N'BC9A42BF-0A1F-45CB-BC67-085B845D9D0A', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0988872', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0988872', 126), N'dang hoc');
  END;
  IF EXISTS (SELECT 1 FROM dbo.dang_ky_khoa_hoc WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4')
  BEGIN
    UPDATE dbo.dang_ky_khoa_hoc SET ma_don_hang=N'F878B093-ED46-4820-8ED5-237FF7B34B17' WHERE ma_hoc_vien=N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD' AND ma_khoa_hoc=N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4';
  END
  ELSE
  BEGIN
    INSERT dbo.dang_ky_khoa_hoc ([ma_dang_ky], [ma_hoc_vien], [ma_khoa_hoc], [ma_don_hang], [ngay_bat_dau], [ngay_het_han], [trang_thai]) VALUES (N'8E14BFF4-5A75-40DC-8DA0-FA80EF12A8EF', N'159D3DFC-1652-47C0-9FC0-8F0FD36B82BD', N'B9ED67AC-EFAA-4837-AE46-C6DC4C17BBA4', N'F878B093-ED46-4820-8ED5-237FF7B34B17', CONVERT(datetime2(7), N'2026-12-12T18:49:14.0587553', 126), CONVERT(datetime2(7), N'2027-06-10T18:49:14.0587553', 126), N'dang hoc');
  END;

  COMMIT TRANSACTION;
END TRY
BEGIN CATCH
  IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
  THROW;
END CATCH;
GO
