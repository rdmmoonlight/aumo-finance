using System.Text.Json;
using Microsoft.Web.WebView2.Core;

namespace DesktopApp;

internal sealed class DesktopMessageRouter
{
    private readonly Control _uiSyncControl;
    private readonly CoreWebView2 _webViewCore;
    private readonly Action<string> _setWindowTitle;

    public DesktopMessageRouter(
        Control uiSyncControl,
        CoreWebView2 webViewCore,
        Action<string> setWindowTitle)
    {
        _uiSyncControl = uiSyncControl;
        _webViewCore = webViewCore;
        _setWindowTitle = setWindowTitle;
    }

    public void HandleRawJsonMessage(string rawJson)
    {
        try
        {
            using var doc = JsonDocument.Parse(rawJson);
            var root = doc.RootElement;

            string? type = root.TryGetProperty("type", out var typeProp)
                ? typeProp.GetString()
                : null;

            string? requestId = root.TryGetProperty("requestId", out var idProp)
                ? idProp.GetString()
                : null;

            switch (type)
            {
                case "GET_APP_INFO":
                    SendToReact(new
                    {
                        type = "APP_INFO_RESPONSE",
                        requestId,
                        payload = new
                        {
                            machineName = Environment.MachineName,
                            osVersion = Environment.OSVersion.ToString(),
                            appVersion = Application.ProductVersion
                        }
                    });
                    break;

                case "SET_WINDOW_TITLE":
                    string? title = root.TryGetProperty("payload", out var payloadProp) &&
                                    payloadProp.TryGetProperty("title", out var titleProp)
                        ? titleProp.GetString()
                        : null;

                    if (!string.IsNullOrWhiteSpace(title))
                    {
                        RunOnUiThread(() => _setWindowTitle(title));
                        SendToReact(new
                        {
                            type = "WINDOW_TITLE_UPDATED",
                            requestId,
                            payload = new { title }
                        });
                    }
                    break;

                default:
                    SendToReact(new
                    {
                        type = "UNKNOWN_MESSAGE",
                        requestId,
                        payload = new { receivedType = type }
                    });
                    break;
            }
        }
        catch (Exception ex)
        {
            SendToReact(new
            {
                type = "ERROR",
                payload = new { message = ex.Message }
            });
        }
    }

    public void SendToReact(object message)
    {
        RunOnUiThread(() =>
        {
            string json = JsonSerializer.Serialize(message);
            _webViewCore.PostWebMessageAsJson(json);
        });
    }

    private void RunOnUiThread(Action action)
    {
        if (_uiSyncControl.IsDisposed)
        {
            return;
        }

        if (_uiSyncControl.InvokeRequired)
        {
            _uiSyncControl.Invoke(action);
            return;
        }

        action();
    }
}