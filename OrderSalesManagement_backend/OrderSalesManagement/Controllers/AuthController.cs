using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderProcessing.Api.Models;
using OrderSalesManagement.Services;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.FullName) ||
                string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new
                {
                    message = "All fields are required"
                });
            }

            if (request.Password.Length < 8)
                return BadRequest(new
                {
                    message = "Password must contain at least 8 characters"
                });

            await _authService.Register(request);

            return Ok(new
            {
                status = true,
                message = "Registration successful"
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new
            {
                status = false,
                message = ex.Message
            });
        }
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var token = await _authService.Login(request);

        if (token == null)
        {
            return Unauthorized(new
            {
                status = false,
                message = "Invalid email or password"
            });
        }

        return Ok(new
        {
            status = true,
            message = "Login successful",
            data = token
        });
    }

    [HttpGet("profile")]
    [Authorize]
    public IActionResult Profile()
    {
        return Ok(new
        {
            userId = User.FindFirst(
                System.Security.Claims.ClaimTypes.NameIdentifier)?.Value,

            name = User.Identity?.Name,

            email = User.FindFirst(
                System.Security.Claims.ClaimTypes.Email)?.Value,

            role = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role)?.Value
        });
    }
}