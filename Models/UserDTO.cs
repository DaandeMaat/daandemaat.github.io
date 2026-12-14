using Microsoft.AspNetCore.Identity;

namespace daandemaat.github.io.Models;

public class User : IdentityUser
{
    public string Naam { get; set; } = string.Empty;
}