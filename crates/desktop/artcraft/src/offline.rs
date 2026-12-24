//! Both desktop entry points use this shell with only a local PNG export command.
use tauri::webview::NewWindowResponse;
use base64::{engine::general_purpose::STANDARD, Engine};
use std::{
  fs,
  io::Write,
  path::Path,
  time::{SystemTime, UNIX_EPOCH},
};
use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};

fn local_page(url: &tauri::Url) -> bool {
  let internal = matches!((url.scheme(), url.host_str()), ("tauri", Some("localhost")) | ("http" | "https", Some("tauri.localhost")));
  internal && url.port().is_none() && matches!(url.path(), "" | "/" | "/index.html")
}

pub fn run() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![save_png])
    .setup(|app| {
      let window = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()));
      let window = window.title("ArtCraft • Offline").inner_size(1280.0, 850.0).min_inner_size(720.0, 480.0);
      window.disable_drag_drop_handler().on_navigation(local_page).on_new_window(|_, _| NewWindowResponse::Deny).build()?;
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("offline desktop could not start");
}

/// The caller supplies pixels only. Never accept a destination, URL or file name from JS.
#[tauri::command]
async fn save_png(app: tauri::AppHandle, encoded: String) -> Result<String, String> {
  let dir = app.path().app_local_data_dir().map_err(|err| err.to_string())?.join("Exports");
  export(&dir, &encoded).map_err(|err| err.to_string())
}

fn export(dir: &Path, encoded: &str) -> std::io::Result<String> {
  use std::io::{Error, ErrorKind};
  if encoded.len() > 96 * 1024 * 1024 {
    return Err(Error::new(ErrorKind::InvalidData, "Image is too large"));
  }
  let png = STANDARD.decode(encoded).map_err(|e| Error::new(ErrorKind::InvalidData, e))?;
  if !png.starts_with(b"\x89PNG\r\n\x1a\n") {
    return Err(Error::new(ErrorKind::InvalidData, "Expected PNG data"));
  }
  fs::create_dir_all(dir)?;
  let stamp = SystemTime::now().duration_since(UNIX_EPOCH).map_err(Error::other)?.as_nanos();
  let path = dir.join(format!("artcraft-{stamp}.png"));
  let mut file = fs::OpenOptions::new().write(true).create_new(true).open(&path)?;
  file.write_all(&png)?;
  file.sync_all()?;
  Ok(path.display().to_string())
}

#[cfg(test)]
mod tests {
  use super::local_page;

  #[test]
  fn invalid_export_does_not_create_a_directory() {
    let dir = std::env::temp_dir().join(format!("artcraft-invalid-{}", std::process::id()));
    assert!(super::export(&dir, "bm90IHBuZw==").is_err());
    assert!(!dir.exists());
  }

  #[test]
  fn only_bundled_entry_points_are_allowed() {
    for url in ["tauri://localhost", "tauri://localhost/", "http://tauri.localhost/index.html", "https://tauri.localhost/"] {
      assert!(local_page(&url.parse().unwrap()));
    }
    for url in ["https://example.org/", "http://localhost:5173/", "http://tauri.localhost:8000/", "tauri://localhost/other", "file:///tmp/index.html"] {
      assert!(!local_page(&url.parse().unwrap()));
    }
  }
}
