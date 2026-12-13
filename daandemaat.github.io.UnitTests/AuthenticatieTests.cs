using System.Net;
using System.Net.Http.Json;

namespace daandemaat.github.io.UnitTests;

public class AuthMeTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private record MeResponse(string? Naam, List<string> Rollen);

    [Fact]
    public async Task Me_Anoniem_Geeft401()
    {
        var client = factory.CreateApiClient();

        var response = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Theory]
    [InlineData(ApiFactory.Admin, "Admin")]
    [InlineData(ApiFactory.Editor, "Editor")]
    [InlineData(ApiFactory.Gebruiker, "Gebruiker")]
    public async Task Me_IngelogdeGebruiker_GeeftEigenNaamEnRol(string email, string rol)
    {
        var client = await factory.LoginAsync(email);

        var response = await client.GetAsync("/api/auth/me");
        var me = await response.Content.ReadFromJsonAsync<MeResponse>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(email, me!.Naam);
        Assert.Equal(new[] { rol }, me.Rollen);
    }

    [Fact]
    public async Task Logout_BeeindigtDeSessie_VolgendeMeGeeft401()
    {
        var client = await factory.LoginAsync(ApiFactory.Editor);

        var logout = await client.PostAsync("/api/auth/logout", null);
        var daarna = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.NoContent, logout.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, daarna.StatusCode);
    }
}