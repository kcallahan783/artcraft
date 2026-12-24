# ArtCraft offline desktop

Both desktop names now launch one local drawing workspace built from ArtCraft's PaintSurface and SceneState. Draw, erase, add shapes, open local PNG, JPEG or WebP images and export PNG. The former Rust API client interface, hosted gallery, accounts, credits, cloud generation, remote models, video, 3D and provider integrations are unavailable. There is no local replacement for cloud inference. The upstream README and original studio sources remain for reference.

The desktop compiles a separate entry point. The only application command writes a new PNG under the app’s local Exports directory and displays the saved path. It accepts no user-supplied filename or URL. There are no opener, HTTP, upload, account, update or provider plugins. It does not import saved cookies. The bundled page forbids network connections and remote scripts. The shell restricts navigation and denies new windows. The two launchers share this policy. No preference or environment variable enables online mode. Retire old builds and remove any existing tokens separately according to your retention policy.

## Stage once on a trusted connected builder

Use a pinned Rust toolchain, Git, Node and npm plus the native Tauri prerequisites. Linux needs GTK 3 and WebKitGTK 4.1. Windows requires an already provisioned WebView2 runtime. The following commands specify the only network-enabled dependency preparation for this build. Skip them when using the matching frozen archives.

```sh
CARGO_NET_OFFLINE=false cargo vendor --locked --versioned-dirs offline-vendor > .cargo/vendor.toml
(cd offline && npm ci --offline=false --ignore-scripts --cache ../offline-cache)
```

Transfer the reviewed checkout, vendor directory, .cargo/vendor.toml and offline-cache with their hashes. Use the same OS and architecture for npm staging and compilation because esbuild has a platform-specific executable. Keep build tools and system packages pinned separately.

## Build disconnected

```sh
(cd offline && npm ci --offline --ignore-scripts --cache ../offline-cache)
node offline/build.mjs
cargo --config .cargo/vendor.toml build --frozen --release -p artcraft
```

Launch target/release/artcraft directly. The compatibility launcher is built with -p artcraft_native. Neither executable starts npm, npx, Nx, Vite, a local web server, Cargo, ffmpeg or a package installer. For development scripts without a Cargo source override, configure the vendored sources in .cargo/config.toml first. The old frontend workspace, API crates, integration tests, CI and packaging tools are outside the offline build. Never run the entire workspace or a downloaded upstream installer on the protected machine.

## Deployment boundary

Deny outbound and inbound networking for the app, WebView subprocesses and the build environment, including DNS, proxies and IPv6. Use a dedicated offline VM or OS policy. Disable shared or synced folders, clipboard sync, system reporting and host launchers. Use local paths only. Browser runtimes, file pickers and OS updates are controlled by the host. The Flatpak manifest grants no network or host updater access. Cargo and npm defaults can be overridden by someone controlling the build. Verify the exact executable and reviewed assets before deployment. Reassess every upgrade.
