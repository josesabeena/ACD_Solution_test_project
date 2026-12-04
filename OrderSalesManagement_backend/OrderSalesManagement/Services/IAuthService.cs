

using OrderProcessing.Api.Models;

namespace OrderSalesManagement.Services
{
    public interface IAuthService
    {
        Task<bool> Register(RegisterRequest request);

        Task<object> Login(LoginRequest request);
    }
}
