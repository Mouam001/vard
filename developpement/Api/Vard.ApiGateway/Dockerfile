# Utiliser l'image officielle .NET pour le runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app

# Utiliser l'image SDK pour construire l'application
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copier les fichiers de solution et les projets
COPY ["Vard.ApiGateway.sln", "./"]
COPY ["Vard.ApiGateway/Vard.ApiGateway.csproj", "Vard.ApiGateway/"]

# Restaurer les dépendances
RUN dotnet restore "./Vard.ApiGateway.sln"

# Copier le reste des fichiers
COPY . .

# Construire l'application
RUN dotnet build "Vard.ApiGateway.sln" -c Release -o /app/build

# Publier l'application
FROM build AS publish
RUN dotnet publish "Vard.ApiGateway/Vard.ApiGateway.csproj" -c Release -o /app/publish

# Créer l'image finale
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
EXPOSE 80
ENTRYPOINT ["dotnet", "Vard.ApiGateway.dll"]
