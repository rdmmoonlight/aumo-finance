namespace AumoBackend.Services.Home;

using AumoBackend.ViewModels.Home;

public interface IHomeService
{
    Task<List<MarketIndicatorDto>> GetMarketIndicatorsAsync();
}
