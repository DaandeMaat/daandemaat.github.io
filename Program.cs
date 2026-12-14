using daandemaat.github.io.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using daandemaat.github.io.Services;
using daandemaat.github.io.Models;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Default")));

builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IBlogService, BlogService>();
builder.Services.AddScoped<ITestService, TestService>();

builder.Services.AddIdentityApiEndpoints<User>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>();

builder.Services.AddAuthorizationBuilder()
    .AddPolicy("CanEditBlogs", policy => policy.RequireRole("Editor", "Admin"))
    .AddPolicy("CanEditProjects", policy => policy.RequireRole("Editor", "Admin"));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        if (app.Configuration.GetValue<bool>("Database:MigrateOnStartup")
        && context.Database.IsRelational())
    {
        await context.Database.MigrateAsync();
    }
    await DbSeeder.SeedAsync(context, app.Environment.ContentRootPath);

    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    await DbSeeder.SeedUsersAsync(userManager, roleManager);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapIdentityApi<User>();

app.MapGet("/api/auth/me", (ClaimsPrincipal user) => Results.Ok(new
{
    naam = user.Identity?.Name,
    rollen = user.FindAll(ClaimTypes.Role).Select(c => c.Value)
})).RequireAuthorization();

app.MapPost("/api/auth/logout", async (SignInManager<User> signInManager) =>
{
    await signInManager.SignOutAsync();
    return Results.NoContent();
}).RequireAuthorization();

app.Run();

public partial class Program { }