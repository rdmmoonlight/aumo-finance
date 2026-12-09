using System.Reflection;
using Serilog;

namespace DesktopShell;

internal sealed class EmbeddedAssetProvider
{
    private static readonly Dictionary<string, string> MimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".html"] = "text/html; charset=utf-8",
        [".htm"] = "text/html; charset=utf-8",
        [".js"] = "application/javascript; charset=utf-8",
        [".mjs"] = "application/javascript; charset=utf-8",
        [".css"] = "text/css; charset=utf-8",
        [".json"] = "application/json; charset=utf-8",
        [".webmanifest"] = "application/manifest+json; charset=utf-8",
        [".svg"] = "image/svg+xml",
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".webp"] = "image/webp",
        [".gif"] = "image/gif",
        [".avif"] = "image/avif",
        [".ico"] = "image/x-icon",
        [".woff"] = "font/woff",
        [".woff2"] = "font/woff2",
        [".ttf"] = "font/ttf",
        [".otf"] = "font/otf",
        [".wasm"] = "application/wasm",
        [".map"] = "application/json; charset=utf-8",
        [".txt"] = "text/plain; charset=utf-8",
        [".xml"] = "application/xml; charset=utf-8"
    };

    private readonly Assembly _assembly;
    private readonly Dictionary<string, string> _resourceMap;

    public EmbeddedAssetProvider(string prefix = "FrontendDist")
        : this(Assembly.GetExecutingAssembly(), prefix)
    {
    }

    public EmbeddedAssetProvider(Assembly assembly, string prefix = "FrontendDist")
    {
        _assembly = assembly ?? throw new ArgumentNullException(nameof(assembly));
        ArgumentException.ThrowIfNullOrWhiteSpace(prefix);

        string normalizedPrefix = prefix.Replace('\\', '/').Trim('/') + "/";
        _resourceMap = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        string[] manifestNames = _assembly.GetManifestResourceNames();
        Log.Debug(
            "Scanning {TotalManifests} assembly manifest resources for prefix '{Prefix}'",
            manifestNames.Length,
            normalizedPrefix);

        foreach (string manifestName in manifestNames)
        {
            string normalizedManifest = manifestName.Replace('\\', '/');
            if (!normalizedManifest.StartsWith(normalizedPrefix, StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            string relativeKey = normalizedManifest[normalizedPrefix.Length..].TrimStart('/');
            if (string.IsNullOrWhiteSpace(relativeKey))
            {
                Log.Warning("Skipping empty relative resource key from manifest '{ManifestName}'", manifestName);
                continue;
            }

            if (!_resourceMap.TryAdd(relativeKey, manifestName))
            {
                Log.Warning(
                    "Duplicate embedded asset key '{RelativeKey}' ignored for manifest '{ManifestName}'",
                    relativeKey,
                    manifestName);
            }
        }

        Log.Information(
            "EmbeddedAssetProvider initialized with {AssetCount} mapped assets (prefix='{Prefix}')",
            _resourceMap.Count,
            normalizedPrefix);

        if (_resourceMap.Count == 0)
        {
            Log.Warning(
                "No embedded assets matched prefix '{Prefix}'. Check MSBuild EmbeddedResource LogicalName configuration.",
                normalizedPrefix);
        }
    }

    public int AssetCount => _resourceMap.Count;

    public bool TryResolveAssetPath(string? relativePath, out string resolvedPath, bool spaFallback = true)
    {
        string cleanPath = NormalizePath(relativePath);
        if (string.IsNullOrEmpty(cleanPath))
        {
            cleanPath = "index.html";
        }

        if (_resourceMap.ContainsKey(cleanPath))
        {
            resolvedPath = cleanPath;
            return true;
        }

        // Fallback ke index.html untuk rute SPA (tanpa ekstensi file)
        if (spaFallback && !Path.HasExtension(cleanPath) && _resourceMap.ContainsKey("index.html"))
        {
            Log.Debug("SPA fallback applied: '{RequestedPath}' -> 'index.html'", cleanPath);
            resolvedPath = "index.html";
            return true;
        }

        resolvedPath = cleanPath;
        return false;
    }

    public Stream? OpenAssetStream(string? relativePath, bool spaFallback = true)
    {
        if (!TryResolveAssetPath(relativePath, out string resolvedPath, spaFallback))
        {
            Log.Warning("Asset lookup failed for requested path '{RequestedPath}'", relativePath);
            return null;
        }

        if (!_resourceMap.TryGetValue(resolvedPath, out string? manifestName))
        {
            Log.Warning("Resolved asset '{ResolvedPath}' missing in resource map", resolvedPath);
            return null;
        }

        Stream? stream = _assembly.GetManifestResourceStream(manifestName);
        if (stream is null)
        {
            Log.Error("Failed to open manifest stream for '{ManifestName}'", manifestName);
        }

        return stream;
    }

    public static string GetMimeType(string path)
    {
        string ext = Path.GetExtension(NormalizePath(path));
        return MimeTypes.TryGetValue(ext, out string? mime)
            ? mime
            : "application/octet-stream";
    }

    private static string NormalizePath(string? path)
    {
        if (string.IsNullOrWhiteSpace(path))
        {
            return string.Empty;
        }

        return path.Replace('\\', '/').TrimStart('/');
    }
}