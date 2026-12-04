 
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using OrderProcessing.Api.Data;
using OrderProcessing.Api.Models;

namespace OrderProcessing.Api.Controllers;

[ApiController]
[Route("api")] 
public class OrdersController : ControllerBase
{
    private readonly OrderRepository _repo;
    public OrdersController(OrderRepository repo) => _repo = repo;

   

    [HttpGet("accounts")]
    public async Task<IActionResult> Accounts(
    [FromQuery] string type,
    [FromQuery] string search = "")
    {
        try
        {
            if (string.IsNullOrWhiteSpace(type))
            {
                return BadRequest(new APIResponse<object>(
                    false,
                    "Account type is required.",
                    null
                ));
            }

            if (type != "Supplier" && type != "Customer")
            {
                return BadRequest(new APIResponse<object>(
                    false,
                    "Account type must be Supplier or Customer.",
                    null
                ));
            }

            var accounts = await _repo.GetAccounts(type, search);

            return Ok(new APIResponse<object>(
                true,
                accounts == null || !accounts.Any()
                    ? "No accounts found."
                    : "Accounts fetched successfully.",
                accounts
            ));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new APIResponse<string>(
                false,
                "An error occurred while fetching accounts.",
                ex.Message
            ));
        }
    }



    [HttpPost("accounts")]
    public async Task<IActionResult> AddAccount(Account account)
    {
        try
        {
            if (account.AccountType != "Supplier" &&
                account.AccountType != "Customer")
            {
                return BadRequest(new APIResponse<object>(
                    false,
                    "Account type must be Supplier or Customer.",
                    null
                ));
            }

            if (string.IsNullOrWhiteSpace(account.AccountName))
            {
                return BadRequest(new APIResponse<object>(
                    false,
                    "Account name is required.",
                    null
                ));
            }

            var accountID = await _repo.AddAccount(account);

            return Ok(new APIResponse<object>(
                true,
                "Account created successfully",
                new { accountID }
            ));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new APIResponse<string>(
                false,
                "An error occurred while creating account",
                ex.Message
            ));
        }
    }
 

    [HttpGet("items")]
    public async Task<IActionResult> Items([FromQuery] string search = "")
    {
        try
        {
            var items = await _repo.GetItems(search);

            return Ok(new APIResponse<object>(
                true,
                items == null || !items.Any()
                    ? "No items found"
                    : "Items fetched successfully",
                items ?? new List<Item>()
            ));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new APIResponse<string>(
                false,
                "An error occurred while fetching items",
                ex.Message
            ));
        }
    }

    

    [HttpPost("items")]
    public async Task<IActionResult> AddItem(Item item)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(item.ItemCode) ||
                string.IsNullOrWhiteSpace(item.ItemName))
            {
                return BadRequest(new APIResponse<object>(
                    false,
                    "Item code and name are required.",
                    null
                ));
            }

            var itemID = await _repo.AddItem(item);

            return Ok(new APIResponse<object>(
                true,
                "Item created successfully.",
                new { itemID }
            ));
        }
        catch (SqlException ex) when (ex.Number == 2627 || ex.Number == 2601)
        {
            return Conflict(new APIResponse<object>(
                false,
                "Item code already exists.",
                null
            ));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new APIResponse<string>(
                false,
                "An error occurred while creating item.",
                ex.Message
            ));
        }
    }

     

    [HttpGet("orders")]
    public async Task<IActionResult> Orders(
    [FromQuery] string? type,
    [FromQuery] string? search)
    {
        try
        {
            var orders = await _repo.GetOrders(type, search);

            return Ok(new APIResponse<object>(
                true,
                orders == null || !orders.Any()
                    ? "No orders found."
                    : "Orders fetched successfully.",
                orders
            ));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new APIResponse<string>(
                false,
                "An error occurred while fetching orders.",
                ex.Message
            ));
        }
    }

     

    [HttpGet("orders/{id:int}")]
    public async Task<IActionResult> Order(int id)
    {
        try
        {
            var order = await _repo.GetOrder(id);

            if (order == null)
            {
                return NotFound(new APIResponse<object>(
                    false,
                    "Order not found.",
                    null
                ));
            }

            return Ok(new APIResponse<object>(
                true,
                "Order fetched successfully.",
                order
            ));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new APIResponse<string>(
                false,
                "An error occurred while fetching order.",
                ex.Message
            ));
        }
    }
 
    [HttpPost("orders")]
    public async Task<IActionResult> CreateOrder(SaveOrderRequest request)
    {
        try
        {
            var orderNo = await _repo.SaveOrder(null, request);

            return Ok(new APIResponse<object>(
                true,
                "Order created successfully.",
                new { orderNo }
            ));
        }
        catch (Exception ex)
        {
            return BadRequest(new APIResponse<string>(
                false,
                "Failed to create order.",
                ex.Message
            ));
        }
    }

     

    [HttpPut("orders/{id:int}")]
    public async Task<IActionResult> UpdateOrder(int id, SaveOrderRequest request)
    {
        try
        {
            var orderNo = await _repo.SaveOrder(id, request);

            return Ok(new APIResponse<object>(
                true,
                "Order updated successfully.",
                new { orderNo }
            ));
        }
        catch (Exception ex)
        {
            return BadRequest(new APIResponse<string>(
                false,
                "Failed to update order.",
                ex.Message
            ));
        }
    }

     

    [HttpDelete("orders/{id:int}")]
    public async Task<IActionResult> DeleteOrder(int id)
    {
        try
        {
            await _repo.DeleteOrder(id);

            return Ok(new APIResponse<object>(
                true,
                "Order deleted successfully.",
                null
            ));
        }
        catch (Exception ex)
        {
            return BadRequest(new APIResponse<string>(
                false,
                "Failed to delete order.",
                ex.Message
            ));
        }
    }
}
