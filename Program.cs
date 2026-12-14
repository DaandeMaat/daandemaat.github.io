using System.Security.Claims;
using daandemaat.github.io.Data;
using daandemaat.github.io.Models;
using daandemaat.github.io.Services;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Default")));

builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IBlogService, BlogService>();
builder.Services.AddScoped<ITestService, TestService>();

builder.Services.AddIdentityApiEndpoints<User>(o => o.User.RequireUniqueEmail = true)
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>();

builder.Services.AddAuthorizationBuilder()
    .AddPolicy("CanEditBlogs", policy => policy.RequireRole("Editor", "Admin"))
    .AddPolicy("CanEditProjects", policy => policy.RequireRole("Editor", "Admin"));

// Inlogcookie: niet leesbaar voor JavaScript, alleen over HTTPS (lokaal over http toegestaan)
builder.Services.ConfigureApplicationCookie(o =>
{
    o.Cookie.HttpOnly = true;
    o.Cookie.SameSite = SameSiteMode.Lax;
    o.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest
        : CookieSecurePolicy.Always;
    o.ExpireTimeSpan = TimeSpan.FromHours(8);
    o.SlidingExpiration = true;
    o.Events.OnRedirectToLogin = ctx => { ctx.Response.StatusCode = 401; return Task.CompletedTask; };
    o.Events.OnRedirectToAccessDenied = ctx => { ctx.Response.StatusCode = 403; return Task.CompletedTask; };
});

// Achter Azure/nginx: echte client-IP, http/https en hostnaam uit de doorgestuurde headers
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor
                       | ForwardedHeaders.XForwardedProto
                       | ForwardedHeaders.XForwardedHost;
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
});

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
    await DbSeeder.SeedUsersAsync(userManager, roleManager, app.Configuration, app.Environment);
}

app.UseForwardedHeaders();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// CSRF-bescherming: schrijfverzoeken moeten van een toegestane Origin komen
var toegestaneOrigins = (app.Configuration["Security:AllowedOrigins"] ?? "")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

app.Use(async (context, next) =>
{
    var m = context.Request.Method;
    var schrijft = HttpMethods.IsPost(m) || HttpMethods.IsPut(m)
                || HttpMethods.IsDelete(m) || HttpMethods.IsPatch(m);

    if (schrijft && context.Request.Path.StartsWithSegments("/api"))
    {
        var origin = context.Request.Headers.Origin.ToString();
        if (!string.IsNullOrEmpty(origin))
        {
            var eigenOrigin = $"{context.Request.Scheme}://{context.Request.Host}";
            var toegestaan = string.Equals(origin, eigenOrigin, StringComparison.OrdinalIgnoreCase)
                          || toegestaneOrigins.Contains(origin, StringComparer.OrdinalIgnoreCase);
            if (!toegestaan)
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                await context.Response.WriteAsync("Ongeldige Origin.");
                return;
            }
        }
    }
    await next();
});

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Inloggen e.d. van Identity staat nu onder /api/auth/...
app.MapGroup("/api/auth").MapIdentityApi<User>();

// Registreren: nieuw account krijgt altijd de rol Gast
app.MapPost("/api/auth/registreren", async (RegistreerAanvraag aanvraag, UserManager<User> userManager) =>
{
    var gebruiker = new User { UserName = aanvraag.Email, Email = aanvraag.Email };
    var resultaat = await userManager.CreateAsync(gebruiker, aanvraag.Password);
    if (!resultaat.Succeeded)
    {
        return Results.ValidationProblem(resultaat.Errors
            .GroupBy(f => f.Code)
            .ToDictionary(g => g.Key, g => g.Select(f => f.Description).ToArray()));
    }
    await userManager.AddToRoleAsync(gebruiker, "Gast");
    return Results.StatusCode(StatusCodes.Status201Created);
});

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

public record RegistreerAanvraag(string Email, string Password);

public partial class Program { }