namespace OrderProcessing.Api.Models;

public class Account
{
    public int AccountID { get; set; }
    public string AccountType { get; set; } = "";
    public string AccountName { get; set; } = "";
    public string? ContactNumber { get; set; }
    public string? EmailAddress { get; set; }
}

public class Item
{
    public int ItemID { get; set; }
    public string ItemCode { get; set; } = "";
    public string ItemName { get; set; } = "";
    public string ItemUOM { get; set; } = "";
    public decimal PurchasePrice { get; set; }
    public decimal SalePrice { get; set; }
    public int InQty { get; set; }
    public int OutQty { get; set; }
    public int StockQty { get; set; }
}

public class OrderLineRequest
{
    public int ItemID { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Discount { get; set; }
    public string? Reference { get; set; }
    public string? Narration { get; set; }
    public decimal tax { get;   set; }
}

public class SaveOrderRequest
{
    public DateTime OrderDate { get; set; } = DateTime.Today;
    public string OrderType { get; set; } = "";
    public int AccountID { get; set; }
    public string? Reference { get; set; }
    public string? Narration { get; set; }
    public List<OrderLineRequest> Details { get; set; } = new();
    public decimal payable { get;  set; }
    public decimal tax { get;  set; }
}

public class OrderListRow
{
    public int OrderNo { get; set; }
    public DateTime OrderDate { get; set; }
    public string OrderType { get; set; } = "";
    public string AccountType { get; set; } = "";
    public string AccountName { get; set; } = "";
    public string? ContactNumber { get; set; }
    public decimal ItemAmount { get; set; }
    public decimal Discount { get; set; }
    public decimal TotalAmount { get; set; }
}

public class OrderDetailRow
{
    public int OrderDetailNo { get; set; }
    public int ItemID { get; set; }
    public string ItemCode { get; set; } = "";
    public string ItemName { get; set; } = "";
    public string ItemUOM { get; set; } = "";
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal ItemAmount { get; set; }
    public decimal Discount { get; set; }
    public decimal tax { get; set; }
    public decimal TotalAmount { get; set; }
}

public class OrderResponse
{
    public int OrderNo { get; set; }
    public DateTime OrderDate { get; set; }
    public string OrderType { get; set; } = "";
    public int AccountID { get; set; }
    public string AccountName { get; set; } = "";
    public string? Reference { get; set; }
    public string? Narration { get; set; }
    public decimal ItemAmount { get; set; }
    public decimal Discount { get; set; }
    public decimal TotalAmount { get; set; }
    public List<OrderDetailRow> Details { get; set; } = new();
    public decimal tax { get;   set; }
    public decimal payable { get;   set; }
}


public class APIResponse<T>
{
    public bool Status { get; set; }
    public string Message { get; set; }
    public T? Data { get; set; }

    public APIResponse(bool status, string message, T? data)
    {
        Status = status;
        Message = message;
        Data = data;
    }
}

public class RegisterRequest
{
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
}

public class LoginRequest
{
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
}


public class UserModel
{
    public int UserId { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string Role { get; set; } = "";
}