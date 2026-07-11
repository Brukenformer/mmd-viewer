use std::{mem, path::Path, sync::Mutex};

use tauri::{Emitter, Manager};

struct OpenedFiles(Mutex<Vec<String>>);

fn is_supported(path: &Path) -> bool {
    matches!(
        path.extension().and_then(|extension| extension.to_str()).map(str::to_ascii_lowercase).as_deref(),
        Some("mmd" | "mermaid" | "md")
    )
}

#[tauri::command]
fn read_diagram_file(path: String) -> Result<String, String> {
    let path = Path::new(&path);
    if !is_supported(path) {
        return Err("Unsupported file type.".into());
    }
    std::fs::read_to_string(path).map_err(|error| error.to_string())
}

#[tauri::command]
fn take_opened_files(state: tauri::State<'_, OpenedFiles>) -> Vec<String> {
    mem::take(&mut *state.0.lock().expect("opened files lock poisoned"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .manage(OpenedFiles(Mutex::new(Vec::new())))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![read_diagram_file, take_opened_files])
        .build(tauri::generate_context!())
        .expect("error while running mmd-viewer");

    app.run(|app, event| {
        #[cfg(target_os = "macos")]
        if let tauri::RunEvent::Opened { urls } = event {
            let paths: Vec<String> = urls
                .into_iter()
                .filter_map(|url| url.to_file_path().ok())
                .filter(|path| is_supported(path))
                .map(|path| path.to_string_lossy().into_owned())
                .collect();

            if !paths.is_empty() {
                app.state::<OpenedFiles>()
                    .0
                    .lock()
                    .expect("opened files lock poisoned")
                    .extend(paths.clone());
                let _ = app.emit("opened-files", paths);
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
        }
    });
}
