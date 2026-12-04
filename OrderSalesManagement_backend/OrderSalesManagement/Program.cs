//using OrderProcessing.Api.Data;@

//var builder = WebApplication.CreateBuilder(args);

//builder.Services.AddControllers();
//builder.Services.AddEndpointsApiExplorer();
//builder.Services.AddSwaggerGen();
//builder.Services.AddScoped<OrderRepository>();

//builder.Services.AddCors(options =>
//{
//    options.AddPolicy("AngularApp", policy =>
//        policy.WithOrigins("http://localhost:4200")
//              .AllowAnyHeader()
//              .AllowAnyMethod());
//});

//var app = builder.Build();

//app.UseSwagger();
//app.UseSwaggerUI();
//app.UseCors("AngularApp");
//app.MapControllers();

//app.Run();


using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using OrderProcessing.Api.Data;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddScoped<OrderRepository>(); 

builder.Services.AddAuthorization();

builder.Services.AddScoped<OrderSalesManagement.Services.IAuthService, AuthService>();

var app = builder.Build();

app.UseHttpsRedirection();

app.UseCors("AllowAngular");
app.UseSwagger();
app.UseSwaggerUI();
app.UseAuthentication();
app.UseAuthorization(); 
app.MapControllers();

app.Run();