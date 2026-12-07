using System.Data;
using Azure;
using Microsoft.Data.SqlClient;
using OrderProcessing.Api.Models;

namespace OrderProcessing.Api.Data;

public class OrderRepository
{
    private readonly string _connectionString;
 

    public OrderRepository(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection")!;
    }

    public async Task<List<Account>> GetAccounts(string type, string search)
    {
        var result = new List<Account>();
        using var con = new SqlConnection(_connectionString);
        using var cmd = new SqlCommand(@"
            SELECT AccountID,AccountType,AccountName,ContactNumber,EmailAddress
            FROM MstAccount
            WHERE ActiveFlg=1 AND AccountType=@type
              AND AccountName LIKE @search
            ORDER BY AccountName", con);
        cmd.Parameters.AddWithValue("@type", type);
        cmd.Parameters.AddWithValue("@search", "%" + search + "%");
        await con.OpenAsync();
        using var rd = await cmd.ExecuteReaderAsync();
        while (await rd.ReadAsync())
        {
            result.Add(new Account {
                AccountID = (int)rd["AccountID"],
                AccountType = (string)rd["AccountType"],
                AccountName = (string)rd["AccountName"],
                ContactNumber = rd["ContactNumber"] as string,
                EmailAddress = rd["EmailAddress"] as string
            });
        }
        return result;
    }

    public async Task<int> AddAccount(Account account)
    {
        using var con = new SqlConnection(_connectionString);
        using var cmd = new SqlCommand(@"
            INSERT INTO MstAccount(AccountType,AccountName,ContactNumber,EmailAddress)
            OUTPUT INSERTED.AccountID
            VALUES(@type,@name,@phone,@email)", con);
        cmd.Parameters.AddWithValue("@type", account.AccountType);
        cmd.Parameters.AddWithValue("@name", account.AccountName);
        cmd.Parameters.AddWithValue("@phone", (object?)account.ContactNumber ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@email", (object?)account.EmailAddress ?? DBNull.Value);
        await con.OpenAsync();
        return (int)await cmd.ExecuteScalarAsync();
    }

    public async Task<List<Item>> GetItems(string search)
    {
        var result = new List<Item>();
        using var con = new SqlConnection(_connectionString);
        using var cmd = new SqlCommand(@"
            SELECT ItemID,ItemCode,ItemName,ItemUOM,PurchasePrice,SalePrice,
                   InQty,OutQty,StockQty
            FROM MstItem WHERE ActiveFlg=1
              AND (ItemCode LIKE @search OR ItemName LIKE @search)
            ORDER BY ItemName", con);
        cmd.Parameters.AddWithValue("@search", "%" + search + "%");
        await con.OpenAsync();
        using var rd = await cmd.ExecuteReaderAsync();
        while (await rd.ReadAsync())
        {
            result.Add(new Item {
                ItemID=(int)rd["ItemID"], ItemCode=(string)rd["ItemCode"],
                ////ItemName=(string)rd["ItemName"], 
                ItemName =  $"{rd["ItemCode"]} - {rd["ItemName"]} - {rd["InQty"]}",
                ItemUOM = (string)rd["ItemUOM"],
                PurchasePrice=(decimal)rd["PurchasePrice"], SalePrice=(decimal)rd["SalePrice"],
                InQty=(int)rd["InQty"], OutQty=(int)rd["OutQty"], StockQty=(int)rd["StockQty"]
            });
        }
        return result;
    }

    public async Task<Item> AddItem(Item item)
    {
        using var con = new SqlConnection(_connectionString);

        using var cmd = new SqlCommand(@"
        INSERT INTO MstItem
        (
            ItemCode,
            ItemName,
            ItemUOM,
            PurchasePrice,
            SalePrice
        )
        OUTPUT
            INSERTED.ItemID,
            INSERTED.ItemCode,
            INSERTED.ItemName,
            INSERTED.ItemUOM,
            INSERTED.PurchasePrice,
            INSERTED.SalePrice,
            INSERTED.InQty,
            INSERTED.OutQty,
            INSERTED.StockQty
        VALUES
        (
            @code,
            @name,
            @uom,
            @purchase,
            @sale
        )", con);

        cmd.Parameters.AddWithValue("@code", item.ItemCode);
        cmd.Parameters.AddWithValue("@name", item.ItemName);
        cmd.Parameters.AddWithValue("@uom", item.ItemUOM);
        cmd.Parameters.AddWithValue("@purchase", item.PurchasePrice);
        cmd.Parameters.AddWithValue("@sale", item.SalePrice);

        await con.OpenAsync();

        using var rd = await cmd.ExecuteReaderAsync();

        if (await rd.ReadAsync())
        {
            return new Item
            {
                ItemID = Convert.ToInt32(rd["ItemID"]),
                ItemCode = rd["ItemCode"].ToString(),
                ItemName = rd["ItemName"].ToString(),
                ItemUOM = rd["ItemUOM"].ToString(),
                PurchasePrice = Convert.ToDecimal(rd["PurchasePrice"]),
                SalePrice = Convert.ToDecimal(rd["SalePrice"]),
                InQty = Convert.ToInt32(rd["InQty"]),
                OutQty = Convert.ToInt32(rd["OutQty"]),
                StockQty = Convert.ToInt32(rd["StockQty"])
            };
        }

        return null;
    }

    public async Task<List<OrderListRow>> GetOrders(string? type, string? search)
    {
        var result = new List<OrderListRow>();
        using var con = new SqlConnection(_connectionString);
        using var cmd = new SqlCommand(@"
            SELECT h.OrderNo,h.OrderDate,h.OrderType,a.AccountType,a.AccountName,
                   a.ContactNumber,h.ItemAmount,h.Discount,h.TotalAmount
            FROM TrnOrderHead h
            JOIN MstAccount a ON a.AccountID=h.AccountID
            WHERE (@type IS NULL OR h.OrderType=@type)
              AND (@search IS NULL OR CAST(h.OrderNo AS VARCHAR(20)) LIKE @like
                   OR a.AccountName LIKE @like)
            ORDER BY h.OrderNo DESC", con);
        cmd.Parameters.AddWithValue("@type", (object?)type ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@search", (object?)search ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@like", "%" + (search ?? "") + "%");
        await con.OpenAsync();
        using var rd = await cmd.ExecuteReaderAsync();
        while (await rd.ReadAsync())
        {
            result.Add(new OrderListRow {
                OrderNo=(int)rd["OrderNo"], OrderDate=(DateTime)rd["OrderDate"],
                OrderType=(string)rd["OrderType"], AccountType=(string)rd["AccountType"],
                AccountName=(string)rd["AccountName"], ContactNumber=rd["ContactNumber"] as string,
                ItemAmount=(decimal)rd["ItemAmount"], Discount=(decimal)rd["Discount"],
                TotalAmount=(decimal)rd["TotalAmount"]
            });
        }
        return result;
    }

    public async Task<OrderResponse?> GetOrder(int orderNo)
    {
        using var con = new SqlConnection(_connectionString);
        await con.OpenAsync();
        OrderResponse? order = null;
        using (var cmd = new SqlCommand(@"
            SELECT h.*,a.AccountName FROM TrnOrderHead h
            JOIN MstAccount a ON a.AccountID=h.AccountID WHERE h.OrderNo=@id", con))
        {
            cmd.Parameters.AddWithValue("@id", orderNo);
            using var rd = await cmd.ExecuteReaderAsync();
            if (await rd.ReadAsync())
            {
                order = new OrderResponse {
                    OrderNo=(int)rd["OrderNo"], OrderDate=(DateTime)rd["OrderDate"],
                    OrderType=(string)rd["OrderType"], AccountID=(int)rd["AccountID"],
                    AccountName=(string)rd["AccountName"], Reference=rd["Reference"] as string,
                    Narration=rd["Narration"] as string, ItemAmount=(decimal)rd["ItemAmount"],
                    Discount=(decimal)rd["Discount"], TotalAmount=(decimal)rd["TotalAmount"],
                    tax = (decimal)rd["tax"],
                    payable = (decimal)rd["payable"],

                };
            }
        }
        if (order == null) return null;

        using (var cmd = new SqlCommand(@"
            SELECT d.OrderDetailNo,d.ItemID,i.ItemCode,i.ItemName,i.ItemUOM,
                   d.Quantity,d.UnitPrice,d.ItemAmount,d.Discount,d.TotalAmount,d.tax
            FROM TrnOrderDetails d JOIN MstItem i ON i.ItemID=d.ItemID
            WHERE d.OrderNo=@id", con))
        {
            cmd.Parameters.AddWithValue("@id", orderNo);
            using var rd = await cmd.ExecuteReaderAsync();
            while (await rd.ReadAsync())
                order.Details.Add(new OrderDetailRow {
                    OrderDetailNo=(int)rd["OrderDetailNo"], ItemID=(int)rd["ItemID"],
                    ItemCode=(string)rd["ItemCode"], ItemName=(string)rd["ItemName"],
                    ItemUOM=(string)rd["ItemUOM"], Quantity=(int)rd["Quantity"],
                    UnitPrice=(decimal)rd["UnitPrice"], ItemAmount=(decimal)rd["ItemAmount"],
                    Discount=(decimal)rd["Discount"], TotalAmount=(decimal)rd["TotalAmount"],
                    tax = (decimal)rd["tax"]
                });
        }
        return order;
    }

    // One transaction protects the order and stock together.
    // For edit, old stock movements are reversed before new lines are applied.
    public async Task<int> SaveOrder(int? orderNo, SaveOrderRequest request)
    {
        if (request.OrderType != "Purchase" && request.OrderType != "Sale")
            throw new Exception("Order type must be Purchase or Sale.");
        if (request.Details.Count == 0) throw new Exception("Add at least one item.");

        using var con = new SqlConnection(_connectionString);
        await con.OpenAsync();
        using var tx = (SqlTransaction)await con.BeginTransactionAsync();
        try
        {
            if (orderNo.HasValue)
            {
                using var reverse = new SqlCommand(@"
                    UPDATE i SET
                      StockQty = i.StockQty + CASE WHEN h.OrderType='Sale' THEN d.Quantity ELSE -d.Quantity END,
                      OutQty = i.OutQty - CASE WHEN h.OrderType='Sale' THEN d.Quantity ELSE 0 END,
                      InQty = i.InQty - CASE WHEN h.OrderType='Purchase' THEN d.Quantity ELSE 0 END 
                        
                    FROM MstItem i
                    JOIN TrnOrderDetails d ON d.ItemID=i.ItemID
                    JOIN TrnOrderHead h ON h.OrderNo=d.OrderNo
                    WHERE h.OrderNo=@id", con, tx);
                reverse.Parameters.AddWithValue("@id", orderNo.Value);
                await reverse.ExecuteNonQueryAsync();

                using var del = new SqlCommand("DELETE FROM TrnOrderDetails WHERE OrderNo=@id", con, tx);
                del.Parameters.AddWithValue("@id", orderNo.Value);
                await del.ExecuteNonQueryAsync();
            }

            decimal amount = 0, discount = 0;
            foreach (var line in request.Details)
            {
                if (line.Quantity <= 0 || line.UnitPrice < 0 || line.Discount < 0)
                    throw new Exception("Quantity, price or discount is invalid.");
                decimal lineAmount = line.Quantity * line.UnitPrice;
                if (line.Discount > lineAmount) throw new Exception("Line discount cannot exceed line amount.");
                amount += lineAmount;
                discount += line.Discount;
            }
            decimal total = amount - discount;

            if (orderNo.HasValue)
            {
                using var head = new SqlCommand(@"
                    UPDATE TrnOrderHead SET OrderDate=@date,OrderType=@type,AccountID=@account,
                    Reference=@reference,Narration=@narration,ItemAmount=@amount,
                    Discount=@discount,TotalAmount=@total , tax = @tax,payable= @payable WHERE OrderNo=@id", con, tx);
                AddHeaderParameters(head, request, amount, discount, total);
                head.Parameters.AddWithValue("@id", orderNo.Value);
                await head.ExecuteNonQueryAsync();
            }
            else
            {
                using var head = new SqlCommand(@"
                    INSERT INTO TrnOrderHead(OrderDate,OrderType,AccountID,Reference,Narration,
                    ItemAmount,Discount,TotalAmount,tax,payable)
                    OUTPUT INSERTED.OrderNo
                    VALUES(@date,@type,@account,@reference,@narration,@amount,@discount,@total,@tax,@payable)", con, tx);
                AddHeaderParameters(head, request, amount, discount, total);
                orderNo = (int)await head.ExecuteScalarAsync();
            }

            foreach (var line in request.Details)
            {
                // Lock the stock row while validating and updating it.
                using var stock = new SqlCommand(
                    "SELECT StockQty FROM MstItem WITH (UPDLOCK,ROWLOCK) WHERE ItemID=@item AND ActiveFlg=1", con, tx);
                stock.Parameters.AddWithValue("@item", line.ItemID);
                object? stockValue = await stock.ExecuteScalarAsync();
                if (stockValue == null) throw new Exception($"Item {line.ItemID} was not found.");
                int currentStock = (int)stockValue;
                if (request.OrderType == "Sale" && line.Quantity > currentStock)
                    throw new Exception($"Insufficient stock. Available quantity: {currentStock}.");

                using var detail = new SqlCommand(@"
                    INSERT INTO TrnOrderDetails(OrderNo,ItemID,Quantity,UnitPrice,ItemAmount,Discount,tax,TotalAmount,Reference,Narration)
                    VALUES(@order,@item,@qty,@price,@amount,@discount,@tax,@total,@reference,@narration)", con, tx);
                detail.Parameters.AddWithValue("@order", orderNo.Value);
                detail.Parameters.AddWithValue("@item", line.ItemID);
                detail.Parameters.AddWithValue("@qty", line.Quantity);
                detail.Parameters.AddWithValue("@price", line.UnitPrice);
                detail.Parameters.AddWithValue("@amount", line.Quantity * line.UnitPrice);
                detail.Parameters.AddWithValue("@discount", line.Discount);
                detail.Parameters.AddWithValue("@tax", line.tax);
                detail.Parameters.AddWithValue("@total", line.Quantity * line.UnitPrice - line.Discount);
                detail.Parameters.AddWithValue("@reference", (object?)line.Reference ?? DBNull.Value);
                detail.Parameters.AddWithValue("@narration", (object?)line.Narration ?? DBNull.Value);
                await detail.ExecuteNonQueryAsync();

                string stockSql = request.OrderType == "Purchase"
                    ? "UPDATE MstItem SET InQty=InQty+@qty,StockQty=StockQty+@qty WHERE ItemID=@item"
                    : "UPDATE MstItem SET OutQty=OutQty+@qty,StockQty=StockQty-@qty WHERE ItemID=@item";
                using var updateStock = new SqlCommand(stockSql, con, tx);
                updateStock.Parameters.AddWithValue("@qty", line.Quantity);
                updateStock.Parameters.AddWithValue("@item", line.ItemID);
                await updateStock.ExecuteNonQueryAsync();
            }

            await tx.CommitAsync();
            return orderNo.Value;
        }
        catch
        {
            await tx.RollbackAsync();
            throw;
        }
    }

    private static void AddHeaderParameters(SqlCommand cmd, SaveOrderRequest r,
        decimal amount, decimal discount, decimal total)
    {
        cmd.Parameters.AddWithValue("@date", r.OrderDate.Date);
        cmd.Parameters.AddWithValue("@type", r.OrderType);
        cmd.Parameters.AddWithValue("@account", r.AccountID);
        cmd.Parameters.AddWithValue("@reference", (object?)r.Reference ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@narration", (object?)r.Narration ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@amount", amount);
        cmd.Parameters.AddWithValue("@discount", discount);
        cmd.Parameters.AddWithValue("@total", total);
        cmd.Parameters.AddWithValue("@tax", r.tax);
        cmd.Parameters.AddWithValue("@payable", r.payable);
    }

    public async Task DeleteOrder(int orderNo)
    {
        using var con = new SqlConnection(_connectionString);
        await con.OpenAsync();
        using var tx = (SqlTransaction)await con.BeginTransactionAsync();
        try
        {
            using var reverse = new SqlCommand(@"
                UPDATE i SET
                  StockQty = i.StockQty + CASE WHEN h.OrderType='Sale' THEN d.Quantity ELSE -d.Quantity END,
                  OutQty = i.OutQty - CASE WHEN h.OrderType='Sale' THEN d.Quantity ELSE 0 END,
                  InQty = i.InQty - CASE WHEN h.OrderType='Purchase' THEN d.Quantity ELSE 0 END
                FROM MstItem i JOIN TrnOrderDetails d ON d.ItemID=i.ItemID
                JOIN TrnOrderHead h ON h.OrderNo=d.OrderNo WHERE h.OrderNo=@id", con, tx);
            reverse.Parameters.AddWithValue("@id", orderNo);
            await reverse.ExecuteNonQueryAsync();

            using var del = new SqlCommand("DELETE FROM TrnOrderHead WHERE OrderNo=@id", con, tx);
            del.Parameters.AddWithValue("@id", orderNo);
            await del.ExecuteNonQueryAsync();
            await tx.CommitAsync();
        }
        catch { await tx.RollbackAsync(); throw; }
    }
}
