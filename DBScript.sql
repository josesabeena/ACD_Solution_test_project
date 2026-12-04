
--drop table  MstAccount


CREATE TABLE MstAccount (
    AccountID INT IDENTITY(1,1) PRIMARY KEY,
    AccountType VARCHAR(50)  NULL CHECK (AccountType IN ('Supplier','Customer')),
    AccountName VARCHAR(30)  NULL,
    ContactNumber VARCHAR(50) NULL,
    EmailAddress VARCHAR(50) NULL,
    ActiveFlg BIT  NULL DEFAULT 1,
    CreatedBy INT  NULL,
CreatedOn DATETIME2  NULL DEFAULT GETDATE(),
ModifiedBy INT NULL,
ModifiedOn DATETIME2 NULL
);
--drop TABLE MstItem 
CREATE TABLE MstItem (
    ItemID INT IDENTITY(1,1) PRIMARY KEY,
    ItemCode VARCHAR(20)  NULL UNIQUE,
    ItemName VARCHAR(50)  NULL,
    ItemUOM VARCHAR(10)  NULL,
    PurchasePrice DECIMAL(9,2)  NULL DEFAULT 0,
    SalePrice DECIMAL(9,2)  NULL DEFAULT 0,
    InQty INT  NULL DEFAULT 0,
    OutQty INT  NULL DEFAULT 0,
    StockQty INT  NULL DEFAULT 0,
    ActiveFlg BIT  NULL DEFAULT 1,
    CreatedBy INT  NULL,
CreatedOn DATETIME2  NULL DEFAULT GETDATE(),
ModifiedBy INT NULL,
ModifiedOn DATETIME2 NULL
);
--drop TABLE TrnOrderHead
CREATE TABLE TrnOrderHead (
    OrderNo INT IDENTITY(1,1) PRIMARY KEY,
    OrderDate DATE  NULL,
    OrderType VARCHAR(50)  NULL CHECK (OrderType IN ('Purchase','Sale')),
    AccountID INT  NULL FOREIGN KEY REFERENCES MstAccount(AccountID),
    Reference VARCHAR(20) NULL,
    Narration VARCHAR(50) NULL,
    ItemAmount DECIMAL(9,2)  NULL DEFAULT 0,
    Discount DECIMAL(9,2)  NULL DEFAULT 0,
    TotalAmount DECIMAL(9,2)  NULL DEFAULT 0,
    CreatedBy INT  NULL,
    CreatedOn DATETIME2  NULL DEFAULT GETDATE(),
    ModifiedBy INT NULL,
    ModifiedOn DATETIME2 NULL
);
 

--drop TABLE TrnOrderDetails
CREATE TABLE TrnOrderDetails (
    OrderDetailNo INT IDENTITY(1,1) PRIMARY KEY,
    OrderNo INT  NULL FOREIGN KEY REFERENCES TrnOrderHead(OrderNo) ON DELETE CASCADE,
    ItemID INT  NULL FOREIGN KEY REFERENCES MstItem(ItemID),
    Quantity INT  NULL CHECK (Quantity > 0),
    UnitPrice DECIMAL(9,2)  NULL CHECK (UnitPrice >= 0),
    ItemAmount DECIMAL(9,2)  NULL,
    Discount DECIMAL(9,2)  NULL DEFAULT 0,
    TotalAmount DECIMAL(9,2)  NULL,
    Reference VARCHAR(20) NULL,
    Narration VARCHAR(50) NULL,
    CreatedBy INT  NULL,
    CreatedOn DATETIME2  NULL DEFAULT GETDATE(),
    ModifiedBy INT NULL,
    ModifiedOn DATETIME2 NULL
);

CREATE INDEX IX_TrnOrderHead_OrderDate ON TrnOrderHead(OrderDate);
CREATE INDEX IX_TrnOrderHead_OrderType ON TrnOrderHead(OrderType);
CREATE INDEX IX_TrnOrderDetails_OrderNo ON TrnOrderDetails(OrderNo);
GO



CREATE TABLE Users
(
    UserId INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(150) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(500) NOT NULL,
    Role NVARCHAR(30) NOT NULL DEFAULT 'User',
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
);



-- Optional sample master data
INSERT INTO MstAccount
(
    AccountType,
    AccountName,
    ContactNumber,
    EmailAddress,
    CreatedBy
)
VALUES
('Supplier', 'ABC Suppliers', '+919876543210', 'abc@example.com', 1),
('Customer', 'XYZ Customer', '+919876543211', 'xyz@example.com', 1);


INSERT INTO MstItem
(
    ItemCode,
    ItemName,
    ItemUOM,
    PurchasePrice,
    SalePrice,
    StockQty,
    CreatedBy
)
VALUES
('ITM001', 'Laptop', 'Nos', 30000, 35000, 10, 1),
('ITM002', 'Mouse', 'Pcs', 300, 500, 50, 1);

GO





 
alter table TrnOrderDetails add   tax decimal(9,2)
alter table TrnOrderHead add   tax decimal(9,2)
alter table TrnOrderHead add   payable decimal(9,2)




select * from MstAccount
select * from MstItem 
select * from MstItem  
select * from Users

select * from TrnOrderHead order by orderno desc
select * from  TrnOrderDetails order by orderno desc

