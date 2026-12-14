using System.Text.Json;
using daandemaat.github.io.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;

namespace daandemaat.github.io.Data;

public static class DbSeeder
{
    private static readonly JsonSerializerOptions Options = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private record BlogSeed(string Titel, string Inhoud, DateOnly Datum);
    private record ProjectSeed(string Titel, string Beschrijving, string Link, string Categorie, DateOnly Datum);

    public static async Task SeedAsync(AppDbContext context, string contentRootPath)
    {
        var seedPath = Path.Combine(contentRootPath, "Data", "Seed");

        if (!await context.Blogs.AnyAsync())
        {
            var blogs = await LoadAsync<BlogSeed>(Path.Combine(seedPath, "Blogposts.json"));
            context.Blogs.AddRange(blogs.Select(b => new Blog
            {
                Titel = b.Titel,
                Inhoud = b.Inhoud,
                Datum = b.Datum
            }));
        }

        if (!await context.Projecten.AnyAsync())
        {
            var projecten = await LoadAsync<ProjectSeed>(Path.Combine(seedPath, "ProjectDatum.json"));
            context.Projecten.AddRange(projecten.Select(p => new Project
            {
                Titel = p.Titel,
                Beschrijving = p.Beschrijving,
                Link = p.Link,
                Categorie = p.Categorie,
                Datum = p.Datum
            }));
        }

        await context.SaveChangesAsync();
    }

    private static async Task<List<T>> LoadAsync<T>(string path)
    {
        if (!File.Exists(path)) return new List<T>();

        var json = await File.ReadAllTextAsync(path);
        return JsonSerializer.Deserialize<List<T>>(json, Options) ?? new List<T>();
    }
    public static async Task SeedUsersAsync(
    UserManager<User> userManager,
    RoleManager<IdentityRole> roleManager,
    IConfiguration configuratie,
    IHostEnvironment omgeving)
{
    string[] rollen = { "Gast", "Editor", "Admin" };
    foreach (var rol in rollen)
    {
        if (!await roleManager.RoleExistsAsync(rol))
            await roleManager.CreateAsync(new IdentityRole(rol));
    }

    var accounts = new List<(string Email, string Wachtwoord, string Rol)>();

    if (omgeving.IsDevelopment())
    {
        // Alleen lokaal: testaccounts met een bekend wachtwoord
        const string testWachtwoord = "Testwachtwoord123!";
        accounts.Add(("admin@voorbeeld.com", testWachtwoord, "Admin"));
        accounts.Add(("editor@voorbeeld.com", testWachtwoord, "Editor"));
        accounts.Add(("gast@voorbeeld.com", testWachtwoord, "Gast"));
    }
    else
    {
        // Online: alleen een beheerder, als e-mail en wachtwoord als geheim zijn ingesteld
        var email = configuratie["Seed:AdminEmail"];
        var wachtwoord = configuratie["Seed:AdminPassword"];
        if (!string.IsNullOrWhiteSpace(email) && !string.IsNullOrWhiteSpace(wachtwoord))
            accounts.Add((email, wachtwoord, "Admin"));
    }

    foreach (var (email, wachtwoord, rol) in accounts)
    {
        var user = await userManager.FindByNameAsync(email);
        if (user is null)
        {
            user = new User { UserName = email, Email = email };
            var result = await userManager.CreateAsync(user, wachtwoord);
            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                    Console.WriteLine($"[SEED ERROR] {email}: {error.Description}");
                continue;
            }
        }

        if (!await userManager.IsInRoleAsync(user, rol))
            await userManager.AddToRoleAsync(user, rol);
    }
}
}