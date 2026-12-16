# Build: docker build -t sangjit-api backend/Sangjit.Api   (fly deploy does this for you)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Sangjit.Api.csproj ./
RUN dotnet restore
COPY . ./
RUN dotnet publish -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app ./
# Workstation GC keeps memory low on a small Fly machine (one shared CPU).
ENV ASPNETCORE_URLS=http://+:8080 \
    DOTNET_gcServer=0 \
    DOTNET_GCHeapHardLimitPercent=0x4B
EXPOSE 8080
# The base image already runs as a non-root user (app, uid 1654).
USER $APP_UID
ENTRYPOINT ["dotnet", "Sangjit.Api.dll"]
