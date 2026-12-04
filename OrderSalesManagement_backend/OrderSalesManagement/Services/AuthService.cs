
using Microsoft.Data.SqlClient;
using System.Data;
using OrderSalesManagement.Services;
using OrderProcessing.Api.Models;

public class AuthService : IAuthService
{
    private readonly IConfiguration _config;

    public AuthService(IConfiguration config)
    {
        _config = config;
    }

    private string ConnectionString =>
        _config.GetConnectionString("DefaultConnection")!;


    // REGISTER
    public async Task<bool> Register(RegisterRequest request)
    {
        using var con = new SqlConnection(ConnectionString);

        await con.OpenAsync();

        // Check duplicate email
        string checkSql = @"
            SELECT COUNT(1)
            FROM Users
            WHERE Email = @Email";

        using var checkCmd = new SqlCommand(checkSql, con);

        checkCmd.Parameters.Add(
            "@Email", SqlDbType.NVarChar, 150
        ).Value = request.Email.Trim();

        int exists = Convert.ToInt32(
            await checkCmd.ExecuteScalarAsync()
        );

        if (exists > 0)
        {
            throw new Exception("Email already registered.");
        }

        // Insert user
        string sql = @"
            INSERT INTO Users
            (
                FullName,
                Email,
                PasswordHash,
                Role,
                IsActive,
                CreatedAt
            )
            VALUES
            (
                @FullName,
                @Email,
                @Password,
                'User',
                1,
                GETDATE()
            )";

        using var cmd = new SqlCommand(sql, con);

        cmd.Parameters.Add(
            "@FullName", SqlDbType.NVarChar, 150
        ).Value = request.FullName.Trim();

        cmd.Parameters.Add(
            "@Email", SqlDbType.NVarChar, 150
        ).Value = request.Email.Trim();

        cmd.Parameters.Add(
            "@Password", SqlDbType.NVarChar, 255
        ).Value = request.Password;

        int result = await cmd.ExecuteNonQueryAsync();

        return result > 0;
    }


    // LOGIN
    public async Task<object> Login(LoginRequest request)
    {
        using var con = new SqlConnection(ConnectionString);

        await con.OpenAsync();

        string sql = @"
            SELECT UserId, FullName, Email, Role
            FROM Users
            WHERE Email = @Email
              AND PasswordHash = @Password
              AND IsActive = 1";

        using var cmd = new SqlCommand(sql, con);

        cmd.Parameters.Add(
            "@Email", SqlDbType.NVarChar, 150
        ).Value = request.Email.Trim();

        cmd.Parameters.Add(
            "@Password", SqlDbType.NVarChar, 255
        ).Value = request.Password;

        using var reader = await cmd.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        int userId = Convert.ToInt32(reader["UserId"]);
        string name = reader["FullName"].ToString()!;
        string email = reader["Email"].ToString()!;
        string role = reader["Role"].ToString()!;

        // Return user details instead of JWT 

        return new
        {
            UserId = userId,
            FullName = name,
            Email = email,
            Role = role
        };
    }
}
