use std::fs;
use std::path::PathBuf;
use tauri::Manager;

fn provider_config_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to resolve app data dir: {}", e))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create app data dir: {}", e))?;
    Ok(dir.join("provider_config.json"))
}

/// Persist the selected AI provider (including the API key) to a JSON file in
/// the app data directory. Unlike WebView localStorage this is written
/// synchronously to disk, so it survives closing the app right after editing.
#[tauri::command]
pub fn save_provider_config(app: tauri::AppHandle, config: String) -> Result<(), String> {
    let path = provider_config_path(&app)?;
    let tmp = path.with_extension("json.tmp");
    fs::write(&tmp, config.as_bytes()).map_err(|e| format!("Failed to write provider config: {}", e))?;
    if fs::rename(&tmp, &path).is_err() {
        fs::write(&path, config.as_bytes())
            .map_err(|e| format!("Failed to write provider config: {}", e))?;
        let _ = fs::remove_file(&tmp);
    }
    Ok(())
}

#[tauri::command]
pub fn load_provider_config(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let path = provider_config_path(&app)?;
    match fs::read_to_string(&path) {
        Ok(content) => Ok(Some(content)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(format!("Failed to read provider config: {}", e)),
    }
}
