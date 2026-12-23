//! Both desktop entry points use this shell without cloud workers, commands or plugins.
use tauri::webview::NewWindowResponse;
use tauri::{WebviewUrl, WebviewWindowBuilder};

fn local_page(url: &tauri::Url) -> bool {
  let internal = matches!((url.scheme(), url.host_str()), ("tauri", Some("localhost")) | ("http" | "https", Some("tauri.localhost")));
  internal && url.port().is_none() && matches!(url.path(), "/" | "/index.html")
}

pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
      let window = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()));
      let window = window.title("ArtCraft • Offline").inner_size(1280.0, 850.0).min_inner_size(720.0, 480.0);
      window.disable_drag_drop_handler().on_navigation(local_page).on_new_window(|_, _| NewWindowResponse::Deny).build()?;
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("offline desktop could not start");
}

#[cfg(test)]
mod tests {
  use super::local_page;

  #[test]
  fn only_bundled_entry_points_are_allowed() {
    for url in ["tauri://localhost/", "http://tauri.localhost/index.html", "https://tauri.localhost/"] {
      assert!(local_page(&url.parse().unwrap()));
    }
    for url in ["https://example.org/", "http://localhost:5173/", "http://tauri.localhost:8000/", "tauri://localhost/other", "file:///tmp/index.html"] {
      assert!(!local_page(&url.parse().unwrap()));
    }
  }
}
