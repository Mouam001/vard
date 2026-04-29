using Microsoft.AspNetCore.HttpOverrides;

namespace Vard.ApiGateway;

public class Program {
    
    private static readonly String CorsPolicyName = "cors";
    public static void Main(string[] args) {
        Console.WriteLine("Boot sequence started.");
        Console.WriteLine();

        try {
            Console.WriteLine("Creating WebApplicationBuilder.");
            var builder = WebApplication.CreateBuilder(args);
            builder.Configuration.AddUserSecrets<Program>();
            
            
            builder.Services.AddReverseProxy()
                .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

            Console.WriteLine("Configuring CORS.");
            builder.Services.AddCors(options =>
            {
                options.AddPolicy(CorsPolicyName,
                    policy =>
                    {
                        policy.WithOrigins("http://localhost:5173","http://localhost:5174","http://localhost:4173",
                                           "https://www.knari-render-demo.knari.fr", "https://www.demo-pre-prod-456.knari.fr", 
                                           "https://demo-pre-prod-456.knari.fr")
                              .AllowCredentials()
                              .AllowAnyHeader()
                              .AllowAnyMethod();
                    });
            });

            Console.WriteLine("Adding controllers and Swagger.");
            builder.Services.AddControllers();
            builder.Services.AddEndpointsApiExplorer();
            

            Console.WriteLine("Configuring NLog logging providers.");
            builder.Logging.ClearProviders();
            

            Console.WriteLine("Building WebApplication instance.");
            var app = builder.Build();

            Console.WriteLine("Applying EF Core migrations.");
            

            if (app.Environment.IsProduction()) {
                Console.WriteLine("Configuring forwarded headers for production.");
                app.UseForwardedHeaders(new ForwardedHeadersOptions {
                    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
                });
            }

            Console.WriteLine("Configuring middleware pipeline.");
            

            app.UseForwardedHeaders();
            app.UseHttpsRedirection();
            app.UseCors(CorsPolicyName);
            app.UseAuthentication();
            app.UseAuthorization();
            app.MapReverseProxy();

            app.Lifetime.ApplicationStarted.Register(() => Console.WriteLine("Application started."));
            app.Lifetime.ApplicationStopping.Register(() => Console.WriteLine("Application stopping..."));
            app.Lifetime.ApplicationStopped.Register(() => Console.WriteLine("Application stopped."));

            Console.WriteLine("Calling app.Run().");
            app.Run();
        }
        catch (Exception e) {
            Console.WriteLine("Fatal error during application startup.");
            throw;
        }
    }
}