use serde::{Deserialize, Serialize};
use std::path::Path;
use tokio::fs;

#[derive(Debug, Serialize, Deserialize)]
struct ApiRequest {
    id: String,
    name: String,
    method: String,
    url: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct Collection {
    id: String,
    name: String,
    #[serde(rename = "filePath")]
    file_path: String,
    requests: Vec<ApiRequest>,
}

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
async fn create_collection_file(file_path: String, collection: Collection) -> Result<(), String> {
    // 确保父目录存在
    if let Some(parent) = Path::new(&file_path).parent() {
        fs::create_dir_all(parent)
            .await
            .map_err(|e| format!("创建目录失败: {}", e))?;
    }

    // 将 collection 序列化为 JSON
    let json_content = serde_json::to_string_pretty(&collection)
        .map_err(|e| format!("JSON 序列化失败: {}", e))?;

    // 写入文件
    fs::write(&file_path, json_content)
        .await
        .map_err(|e| format!("写入文件失败: {}", e))?;

    Ok(())
}

#[tauri::command]
async fn select_directory(app: tauri::AppHandle) -> Result<Option<String>, String> {
    use tauri_plugin_dialog::DialogExt;
    use tokio::sync::oneshot;
    
    let (tx, rx) = oneshot::channel();
    
    app.dialog()
        .file()
        .pick_folder(move |result| {
            let _ = tx.send(result);
        });
    
    match rx.await {
        Ok(Some(path)) => {
            // FilePath 转换为字符串
            let path_str = path.to_string();
            Ok(Some(path_str))
        },
        Ok(None) => Ok(None),
        Err(_) => Err("接收结果失败".to_string()),
    }
}

#[tauri::command]
async fn save_collection(file_path: String, collection: Collection) -> Result<(), String> {
    let json_content = serde_json::to_string_pretty(&collection)
        .map_err(|e| format!("JSON 序列化失败: {}", e))?;

    fs::write(&file_path, json_content)
        .await
        .map_err(|e| format!("保存文件失败: {}", e))?;

    Ok(())
}

#[tauri::command]
async fn select_json_file(app: tauri::AppHandle) -> Result<Option<String>, String> {
    use tauri_plugin_dialog::DialogExt;
    use tokio::sync::oneshot;
    
    let (tx, rx) = oneshot::channel();
    
    app.dialog()
        .file()
        .add_filter("JSON files", &["json"])
        .pick_file(move |result| {
            let _ = tx.send(result);
        });
    
    match rx.await {
        Ok(Some(path)) => {
            let path_str = path.to_string();
            Ok(Some(path_str))
        },
        Ok(None) => Ok(None),
        Err(_) => Err("接收结果失败".to_string()),
    }
}

#[tauri::command]
async fn load_collection(file_path: String) -> Result<Collection, String> {
    let content = fs::read_to_string(&file_path)
        .await
        .map_err(|e| format!("读取文件失败: {}", e))?;

    let collection: Collection = serde_json::from_str(&content)
        .map_err(|e| format!("JSON 解析失败: {}", e))?;

    Ok(collection)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            create_collection_file,
            select_directory,
            save_collection,
            load_collection,
            select_json_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
