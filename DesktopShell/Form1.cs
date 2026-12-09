using System.Diagnostics;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Serilog;

namespace DesktopShell;

public partial class Form1 : Form
{
    private const string VirtualHost = "app.local";

    private readonly WebView2 _webView = new();
    private readonly EmbeddedAssetProvider _assetProvider = new("FrontendDist");

    public Form1()
    {
        Log.Information("Form1 constructor starting...");

        InitializeComponent();

        Text = "Desktop App";
        Size = new Size(1280, 800);
        MinimumSize = new Size(800, 600);
        StartPosition = FormStartPosition.CenterScreen;
        WindowState = FormWindowState.Maximized;

        _webView.Dock = DockStyle.Fill;
        Controls.Add(_webView);

        Shown += OnFormShown;
        FormClosing += OnFormClosing;

        Log.Information(
            "Form1 constructor completed. Bounds={Bounds}, WindowState={WindowState}",
            Bounds,
            WindowState);
    }

    private async void OnFormShown(object? sender, EventArgs e)
    {
        Shown -= OnFormShown;
        Log.Information("Form1 Shown fired. ClientSize={ClientSize}", ClientSize);
        await InitializeWebViewAsync();
    }

    private async Task InitializeWebViewAsync()
    {
        try
        {
            string userDataFolder = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "DesktopApp",
                "WebView2");

            Directory.CreateDirectory(userDataFolder);
            Log.Information("Creating CoreWebView2Environment at {UserDataFolder}", userDataFolder);

            var env = await CoreWebView2Environment.CreateAsync(userDataFolder: userDataFolder);

            Log.Information("Ensuring CoreWebView2...");
            await _webView.EnsureCoreWebView2Async(env);

            var core = _webView.CoreWebView2;
            Log.Information(
                "CoreWebView2 initialized. BrowserVersion={BrowserVersion}",
                core.Environment.BrowserVersionString);

            core.AddWebResourceRequestedFilter($"https://{VirtualHost}/*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += OnWebResourceRequested;
            core.NavigationStarting += OnNavigationStarting;
            core.NavigationCompleted += OnNavigationCompleted;
            core.ProcessFailed += OnProcessFailed;
            core.WebMessageReceived += OnWebMessageReceived;

            // Navigasi ke root host agar pathname menjadi "/"
            string targetUrl = $"https://{VirtualHost}/";
            Log.Information("Navigating to {TargetUrl}", targetUrl);
            core.Navigate(targetUrl);
        }
        catch (Exception ex)
        {
            Log.Error(ex, "Failed in InitializeWebViewAsync");
            MessageBox.Show(
                $"Gagal menginisialisasi WebView2:\n{ex.Message}",
                "WebView2 Error",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error);
        }
    }

    private void OnNavigationStarting(object? sender, CoreWebView2NavigationStartingEventArgs args)
    {
        Log.Debug(
            "NavigationStarting -> Uri={Uri}, IsRedirected={IsRedirected}",
            args.Uri,
            args.IsRedirected);

        if (!Uri.TryCreate(args.Uri, UriKind.Absolute, out var uri))
        {
            return;
        }

        if (!string.Equals(uri.Host, VirtualHost, StringComparison.OrdinalIgnoreCase))
        {
            if (uri.Scheme is "http" or "https")
            {
                Log.Information("Redirecting external URL to system browser: {Uri}", args.Uri);
                try
                {
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = uri.AbsoluteUri,
                        UseShellExecute = true
                    });
                }
                catch (Exception ex)
                {
                    Log.Warning(ex, "Failed to open external URL {Uri}", uri.AbsoluteUri);
                }
            }

            args.Cancel = true;
        }
    }

    private void OnNavigationCompleted(object? sender, CoreWebView2NavigationCompletedEventArgs args)
    {
        string currentSource = _webView.CoreWebView2?.Source ?? string.Empty;

        Log.Information(
            "NavigationCompleted -> Source={Source}, IsSuccess={IsSuccess}, HttpStatus={HttpStatus}, WebErrorStatus={WebErrorStatus}",
            currentSource,
            args.IsSuccess,
            args.HttpStatusCode,
            args.WebErrorStatus);

        if (!args.IsSuccess)
        {
            MessageBox.Show(
                $"Gagal memuat halaman web.\nURI: {currentSource}\nError: {args.WebErrorStatus}",
                "Navigation Error",
                MessageBoxButtons.OK,
                MessageBoxIcon.Warning);
        }
    }

    private void OnProcessFailed(object? sender, CoreWebView2ProcessFailedEventArgs args)
    {
        Log.Error(
            "WebView2 ProcessFailed -> Kind={Kind}, Reason={Reason}, ExitCode={ExitCode}",
            args.ProcessFailedKind,
            args.Reason,
            args.ExitCode);

        MessageBox.Show(
            $"Proses WebView2 berhenti/gagal: {args.ProcessFailedKind} ({args.Reason})",
            "WebView2 Process Failed",
            MessageBoxButtons.OK,
            MessageBoxIcon.Error);
    }

    private void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs args)
    {
        Log.Debug("WebMessageReceived -> RawJson={RawJson}", args.WebMessageAsJson);
    }

    private void OnWebResourceRequested(object? sender, CoreWebView2WebResourceRequestedEventArgs args)
    {
        if (_webView.CoreWebView2 is null)
        {
            return;
        }

        if (!Uri.TryCreate(args.Request.Uri, UriKind.Absolute, out var uri) ||
            !string.Equals(uri.Host, VirtualHost, StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        string relativePath = Uri.UnescapeDataString(uri.AbsolutePath).TrimStart('/');
        if (string.IsNullOrEmpty(relativePath))
        {
            relativePath = "index.html";
        }

        Stream? resourceStream = _assetProvider.OpenAssetStream(relativePath);

        // Fallback ke index.html jika aset tidak ditemukan dan bukan request aset statis di /assets/
        // (mencegah rute SPA bertitik seperti /detail/user.name terkena 404)
        bool looksLikeStaticAsset =
            relativePath.StartsWith("assets/", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".js", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".css", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".map", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".png", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".jpg", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".jpeg", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".webp", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".svg", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".ico", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".woff", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".woff2", StringComparison.OrdinalIgnoreCase) ||
            relativePath.EndsWith(".json", StringComparison.OrdinalIgnoreCase);

        if (resourceStream is null && !looksLikeStaticAsset)
        {
            Log.Debug("SPA route fallback to index.html for path {RelativePath}", relativePath);
            relativePath = "index.html";
            resourceStream = _assetProvider.OpenAssetStream(relativePath);
        }

        var env = _webView.CoreWebView2.Environment;

        if (resourceStream is null)
        {
            Log.Warning(
                "Embedded asset not found -> Uri={Uri}, RelativePath={RelativePath}",
                args.Request.Uri,
                relativePath);

            args.Response = env.CreateWebResourceResponse(
                Stream.Null,
                404,
                "Not Found",
                "Content-Type: text/plain; charset=utf-8");
            return;
        }

        string mimeType = EmbeddedAssetProvider.GetMimeType(relativePath);
        Log.Debug(
            "Serving embedded asset -> RelativePath={RelativePath}, MimeType={MimeType}, Length={Length}",
            relativePath,
            mimeType,
            resourceStream.Length);

        args.Response = env.CreateWebResourceResponse(
            resourceStream,
            200,
            "OK",
            $"Content-Type: {mimeType}");
    }

    private void OnFormClosing(object? sender, FormClosingEventArgs e)
    {
        if (_webView.CoreWebView2 is not null)
        {
            _webView.CoreWebView2.WebResourceRequested -= OnWebResourceRequested;
            _webView.CoreWebView2.NavigationStarting -= OnNavigationStarting;
            _webView.CoreWebView2.NavigationCompleted -= OnNavigationCompleted;
            _webView.CoreWebView2.ProcessFailed -= OnProcessFailed;
            _webView.CoreWebView2.WebMessageReceived -= OnWebMessageReceived;
        }
    }
}