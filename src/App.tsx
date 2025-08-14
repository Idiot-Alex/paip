import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import {
  Plus,
  ChevronRight,
  MoreVertical,
  Settings,
  FolderOpen,
  Search,
  FileText,
  MessageCircle,
  ExternalLink,
  Download,
  BookOpen,
  Bug,
  Github,
  Copy,
  Play,
  Edit,
  Trash2,
  Folder,
  Code,
} from "lucide-react";
import Navbar from "./components/Navbar";
import "./App.css";

interface ApiRequest {
  id: string;
  name: string;
  method: string;
  url: string;
}

interface Collection {
  id: string;
  name: string;
  filePath: string;
  requests: ApiRequest[];
}

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");
  const [collections, setCollections] = useState<Collection[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [newCollectionPath, setNewCollectionPath] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState("");
  const [requestType, setRequestType] = useState<"http" | "curl">("http");
  const [newRequestName, setNewRequestName] = useState("");
  const [newRequestMethod, setNewRequestMethod] = useState("GET");
  const [newRequestUrl, setNewRequestUrl] = useState("");
  const [newRequestCurl, setNewRequestCurl] = useState("");

  // 搜索过滤功能
  const filteredCollections = collections
    .map((collection) => {
      if (!searchKeyword.trim()) {
        return collection;
      }

      const keyword = searchKeyword.toLowerCase().trim();

      // 过滤API请求
      const filteredRequests = collection.requests.filter(
        (request) =>
          request.name.toLowerCase().includes(keyword) ||
          request.url.toLowerCase().includes(keyword) ||
          request.method.toLowerCase().includes(keyword),
      );

      // 如果collection名称匹配或者有匹配的API请求，则显示该collection
      const collectionMatches = collection.name.toLowerCase().includes(keyword);

      if (collectionMatches || filteredRequests.length > 0) {
        return {
          ...collection,
          requests: collectionMatches ? collection.requests : filteredRequests,
        };
      }

      return null;
    })
    .filter(Boolean) as Collection[];

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  const addCollection = async () => {
    if (newCollectionName.trim() && newCollectionPath.trim()) {
      try {
        const newCollection: Collection = {
          id: Date.now().toString(),
          name: newCollectionName.trim(),
          filePath: newCollectionPath.trim(),
          requests: [],
        };

        // 调用 Tauri 接口创建本地 JSON 文件
        await invoke("create_collection_file", {
          filePath: newCollectionPath.trim(),
          collection: newCollection,
        });

        setCollections([...collections, newCollection]);
        setNewCollectionName("");
        setNewCollectionPath("");
        setShowCreateModal(false);
        setErrorMessage("");
      } catch (error) {
        console.error("创建 collection 失败:", error);
        setErrorMessage(`创建 Collection 失败: ${error}`);
      }
    }
  };

  const selectDirectory = async () => {
    try {
      const selected = (await invoke("select_directory")) as string;
      if (selected) {
        const fileName = newCollectionName.trim() || "collection";
        setNewCollectionPath(`${selected}/${fileName}.json`);
      }
    } catch (error) {
      console.error("选择目录失败:", error);
    }
  };

  const openCollection = async () => {
    try {
      const selectedFile = (await invoke("select_json_file")) as string;
      if (selectedFile) {
        const collection = (await invoke("load_collection", {
          filePath: selectedFile,
        })) as Collection;

        // 检查是否已经存在相同的collection
        const existingIndex = collections.findIndex(
          (c) => c.filePath === selectedFile,
        );
        if (existingIndex !== -1) {
          // 如果存在，更新该collection
          const updatedCollections = [...collections];
          updatedCollections[existingIndex] = collection;
          setCollections(updatedCollections);
        } else {
          // 如果不存在，添加新的collection
          setCollections([...collections, collection]);
        }
        setErrorMessage("");
      }
    } catch (error) {
      console.error("打开 collection 失败:", error);
      setErrorMessage(`打开 Collection 失败: ${error}`);
    }
  };

  const removeCollection = (collectionId: string) => {
    const collectionToRemove = collections.find((c) => c.id === collectionId);
    if (
      collectionToRemove &&
      confirm(`确定要删除 Collection "${collectionToRemove.name}" 吗？`)
    ) {
      setCollections(collections.filter((c) => c.id !== collectionId));
    }
  };

  const parseCurlCommand = (curlCommand: string) => {
    // 简单的cURL解析器
    const trimmed = curlCommand.trim();

    // 提取方法
    let method = "GET";
    if (trimmed.includes("-X ") || trimmed.includes("--request ")) {
      const methodMatch = trimmed.match(/(?:-X|--request)\s+([A-Z]+)/i);
      if (methodMatch) {
        method = methodMatch[1].toUpperCase();
      }
    } else if (trimmed.includes("-d ") || trimmed.includes("--data")) {
      method = "POST";
    }

    // 提取URL
    let url = "";
    const urlMatch = trimmed.match(
      /curl\s+(?:-[^\s]+\s+)*['"]?([^'"\s]+)['"]?/,
    );
    if (urlMatch) {
      url = urlMatch[1];
    }

    return { method, url };
  };

  const clearNewRequestForm = () => {
    setNewRequestName("");
    setNewRequestMethod("GET");
    setNewRequestUrl("");
    setNewRequestCurl("");
    setRequestType("http");
    setSelectedCollectionId("");
  };

  const createNewRequest = async () => {
    if (!newRequestName.trim() || !selectedCollectionId) return;

    let method = newRequestMethod;
    let url = newRequestUrl;

    if (requestType === "curl") {
      if (!newRequestCurl.trim()) return;
      const parsed = parseCurlCommand(newRequestCurl);
      method = parsed.method;
      url = parsed.url;
    } else {
      if (!newRequestUrl.trim()) return;
    }

    const newRequest: ApiRequest = {
      id: `${selectedCollectionId}-${Date.now()}`,
      name: newRequestName.trim(),
      method: method,
      url: url,
    };

    const updatedCollections = collections.map((collection) =>
      collection.id === selectedCollectionId
        ? { ...collection, requests: [...collection.requests, newRequest] }
        : collection,
    );

    // 保存到文件
    const updatedCollection = updatedCollections.find(
      (c) => c.id === selectedCollectionId,
    );
    if (updatedCollection) {
      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(updatedCollections);
        setShowNewRequestModal(false);
        clearNewRequestForm();
        setErrorMessage("");
      } catch (error) {
        console.error("保存 API 请求失败:", error);
        setErrorMessage(`保存 API 请求失败: ${error}`);
      }
    }
  };

  const renameRequest = async (collectionId: string, requestId: string) => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) return;
    
    const request = collection.requests.find(r => r.id === requestId);
    if (!request) return;

    const newName = prompt("请输入新的请求名称:", request.name);
    if (newName && newName.trim() && newName.trim() !== request.name) {
      const updatedRequests = collection.requests.map(r =>
        r.id === requestId ? { ...r, name: newName.trim() } : r
      );
      const updatedCollection = { ...collection, requests: updatedRequests };
      
      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(collections.map(c =>
          c.id === collectionId ? updatedCollection : c
        ));
        setErrorMessage("");
      } catch (error) {
        console.error("重命名请求失败:", error);
        setErrorMessage(`重命名请求失败: ${error}`);
      }
    }
  };

  const cloneRequest = async (collectionId: string, requestId: string) => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) return;
    
    const request = collection.requests.find(r => r.id === requestId);
    if (!request) return;

    const clonedRequest: ApiRequest = {
      ...request,
      id: `${collectionId}-${Date.now()}`,
      name: `${request.name} (Copy)`,
    };

    const updatedCollection = {
      ...collection,
      requests: [...collection.requests, clonedRequest],
    };

    try {
      await invoke("save_collection", {
        filePath: updatedCollection.filePath,
        collection: updatedCollection,
      });
      setCollections(collections.map(c =>
        c.id === collectionId ? updatedCollection : c
      ));
      setErrorMessage("");
    } catch (error) {
      console.error("克隆请求失败:", error);
      setErrorMessage(`克隆请求失败: ${error}`);
    }
  };

  const deleteRequest = async (collectionId: string, requestId: string) => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) return;
    
    const request = collection.requests.find(r => r.id === requestId);
    if (!request) return;

    if (confirm(`确定要删除请求 "${request.name}" 吗？`)) {
      const updatedCollection = {
        ...collection,
        requests: collection.requests.filter(r => r.id !== requestId),
      };

      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(collections.map(c =>
          c.id === collectionId ? updatedCollection : c
        ));
        setErrorMessage("");
      } catch (error) {
        console.error("删除请求失败:", error);
        setErrorMessage(`删除请求失败: ${error}`);
      }
    }
  };

  const runRequest = (request: ApiRequest) => {
    // TODO: 实现请求执行功能
    console.log("运行请求:", request);
  };

  const generateCode = (request: ApiRequest) => {
    // TODO: 实现代码生成功能
    console.log("生成代码:", request);
  };

  const renameCollection = async (collectionId: string) => {
    const collection = collections.find((c) => c.id === collectionId);
    if (!collection) return;

    const newName = prompt("请输入新的 Collection 名称:", collection.name);
    if (newName && newName.trim() && newName.trim() !== collection.name) {
      const updatedCollection = { ...collection, name: newName.trim() };
      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(
          collections.map((c) =>
            c.id === collectionId ? updatedCollection : c,
          ),
        );
        setErrorMessage("");
      } catch (error) {
        console.error("重命名 Collection 失败:", error);
        setErrorMessage(`重命名 Collection 失败: ${error}`);
      }
    }
  };

  return (
    <div className="drawer lg:drawer-open">
      <input id="drawer-toggle" type="checkbox" className="drawer-toggle" />

      {/* Drawer content - main content area */}
      <div className="drawer-content flex flex-col">
        <Navbar />

        {/* Main content */}
        <main className="flex-1 p-8 lg:p-12">
          <div className="max-w-2xl">
            {/* 产品Logo和名称 */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="avatar placeholder">
                  <div className="bg-primary text-primary-content rounded-2xl w-16 h-16">
                    <span className="text-2xl font-bold flex items-center justify-center w-full h-full">
                      P
                    </span>
                  </div>
                </div>
                <div>
                  <h1 className="text-4xl font-bold">papi</h1>
                </div>
              </div>
              <p className="text-lg text-base-content/60">
                Opensource IDE for exploring and testing APIs
              </p>
            </div>

            {/* COLLECTIONS 分组 */}
            <div className="mb-12">
              <h2 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-4">
                COLLECTIONS
              </h2>
              <div className="space-y-3">
                <button
                  className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
                  onClick={() => setShowCreateModal(true)}
                >
                  <Plus className="w-5 h-5 text-base-content/70" />
                  <span className="text-base">Create Collection</span>
                </button>
                <button
                  className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
                  onClick={openCollection}
                >
                  <Copy className="w-5 h-5 text-base-content/70" />
                  <span className="text-base">Open Collection</span>
                </button>
                <button
                  className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
                  onClick={() => {
                    // TODO: 实现导入Collection功能
                    console.log("Import collection clicked");
                  }}
                >
                  <Download className="w-5 h-5 text-base-content/70" />
                  <span className="text-base">Import Collection</span>
                </button>
              </div>
            </div>

            {/* LINKS 分组 */}
            <div>
              <h2 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-4">
                LINKS
              </h2>
              <div className="space-y-3">
                <a
                  href="https://github.com/your-username/papi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
                >
                  <BookOpen className="w-5 h-5 text-base-content/70" />
                  <span className="text-base">Documentation</span>
                </a>
                <a
                  href="https://github.com/your-username/papi/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
                >
                  <Bug className="w-5 h-5 text-base-content/70" />
                  <span className="text-base">Report Issues</span>
                </a>
                <a
                  href="https://github.com/your-username/papi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
                >
                  <Github className="w-5 h-5 text-base-content/70" />
                  <span className="text-base">GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Drawer sidebar */}
      <div className="drawer-side">
        <label
          htmlFor="drawer-toggle"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <aside className="min-h-full w-64 bg-base-200 text-base-content flex flex-col">
          {/* 第一行：Logo 和标题 */}
          <div className="p-4 border-b border-base-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="avatar placeholder">
                  <div className="bg-primary text-primary-content rounded-xl w-10 h-10">
                    <span className="text-lg font-bold flex items-center justify-center w-full h-full">
                      P
                    </span>
                  </div>
                </div>
                <div>
                  <h1 className="text-xl font-bold">Papi</h1>
                  <p className="text-xs text-base-content/70">API 管理工具</p>
                </div>
              </div>
              <div className="dropdown dropdown-end">
                <button
                  tabIndex={0}
                  className="btn btn-ghost btn-square btn-sm"
                >
                  <MoreVertical className="w-4 h-4 text-gray-500" />
                </button>
                <ul
                  tabIndex={0}
                  className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow-lg border border-base-300"
                >
                  <li>
                    <a
                      onClick={() => setShowCreateModal(true)}
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Create Collection
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={openCollection}
                      className="flex items-center gap-2"
                    >
                      <FolderOpen className="w-4 h-4" />
                      Open Collection
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* 第二行：接口集合树形结构 */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* 错误提示 */}
            {errorMessage && (
              <div className="alert alert-error mb-4">
                <span>{errorMessage}</span>
                <button
                  className="btn btn-ghost btn-xs"
                  onClick={() => setErrorMessage("")}
                >
                  ✕
                </button>
              </div>
            )}

            <div className="space-y-2">
              {/* 搜索框 */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none z-10" />
                  <input
                    type="text"
                    placeholder="搜索API请求..."
                    className="input input-bordered input-sm w-full pl-10 pr-3"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>
              </div>

              {/* 添加新集合按钮 */}
              <div className="mb-4">
                <button
                  className="btn btn-outline btn-sm w-full"
                  onClick={() => setShowCreateModal(true)}
                >
                  <Plus className="w-4 h-4" />
                  Create Collection
                </button>
              </div>

              {/* 分隔符 */}
              <div className="divider my-2"></div>

              {/* Collections */}
              {filteredCollections.length > 0 ? (
                filteredCollections.map((collection) => (
                  <div key={collection.id} className="mb-1">
                    <details className="group">
                      <summary className="flex items-center justify-between px-2 py-1.5 hover:bg-gray-100 cursor-pointer list-none rounded">
                        <div className="flex items-center gap-1.5">
                          <ChevronRight className="w-3 h-3 transition-transform group-open:rotate-90 text-gray-500" />
                          <span className="text-sm text-gray-800 font-normal">
                            {collection.name}
                          </span>
                        </div>
                        <div className="dropdown dropdown-end">
                          <button
                            tabIndex={0}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="w-3 h-3 text-gray-500" />
                          </button>
                          <ul
                            tabIndex={0}
                            className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow-lg border border-base-300"
                          >
                            <li>
                              <a
                                onClick={() => {
                                  setSelectedCollectionId(collection.id);
                                  setShowNewRequestModal(true);
                                }}
                                className="flex items-center gap-2"
                              >
                                <Plus className="w-4 h-4" />
                                New Request
                              </a>
                            </li>
                            <li>
                              <a
                                onClick={() => {
                                  // TODO: 实现新建文件夹功能
                                  console.log("New Folder clicked");
                                }}
                                className="flex items-center gap-2"
                              >
                                <Folder className="w-4 h-4" />
                                New Folder
                              </a>
                            </li>
                            <div className="divider my-1"></div>
                            <li>
                              <a
                                onClick={() => {
                                  // TODO: 实现克隆功能
                                  console.log(
                                    "Clone collection:",
                                    collection.id,
                                  );
                                }}
                                className="flex items-center gap-2"
                              >
                                <Copy className="w-4 h-4" />
                                Clone
                              </a>
                            </li>
                            <li>
                              <a
                                onClick={() => {
                                  // TODO: 实现运行功能
                                  console.log("Run collection:", collection.id);
                                }}
                                className="flex items-center gap-2"
                              >
                                <Play className="w-4 h-4" />
                                Run
                              </a>
                            </li>
                            <li>
                              <a
                                onClick={() => renameCollection(collection.id)}
                                className="flex items-center gap-2"
                              >
                                <Edit className="w-4 h-4" />
                                Rename
                              </a>
                            </li>
                            <li>
                              <a
                                onClick={() => {
                                  // TODO: 实现导出功能
                                  console.log(
                                    "Export collection:",
                                    collection.id,
                                  );
                                }}
                                className="flex items-center gap-2"
                              >
                                <Download className="w-4 h-4" />
                                Export
                              </a>
                            </li>
                            <div className="divider my-1"></div>
                            <li>
                              <a
                                onClick={() => removeCollection(collection.id)}
                                className="flex items-center gap-2 text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                                Remove
                              </a>
                            </li>
                            <li>
                              <a
                                onClick={() => {
                                  // TODO: 实现设置功能
                                  console.log(
                                    "Collection settings:",
                                    collection.id,
                                  );
                                }}
                                className="flex items-center gap-2"
                              >
                                <Settings className="w-4 h-4" />
                                Settings
                              </a>
                            </li>
                          </ul>
                        </div>
                      </summary>
                      <div className="ml-4 mt-0.5">
                        {/* API 请求列表 */}
                        {collection.requests.map((request) => (
                          <div
                            key={request.id}
                            className="group flex items-center justify-between px-2 py-1.5 hover:bg-gray-100 cursor-pointer rounded ml-1"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs font-semibold px-1 py-0.5 rounded text-white ${
                                  request.method === "GET"
                                    ? "bg-green-600"
                                    : request.method === "POST"
                                      ? "bg-purple-600"
                                      : request.method === "PUT"
                                        ? "bg-blue-600"
                                        : request.method === "DELETE"
                                          ? "bg-red-600"
                                          : "bg-gray-600"
                                }`}
                              >
                                {request.method}
                              </span>
                              <span className="text-sm text-gray-800">
                                {request.name}
                              </span>
                            </div>
                            
                            <div className="dropdown dropdown-end">
                              <button
                                tabIndex={0}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreVertical className="w-3 h-3 text-gray-500" />
                              </button>
                              <ul
                                tabIndex={0}
                                className="dropdown-content menu bg-base-100 rounded-box z-[1] w-48 p-2 shadow-lg border border-base-300"
                              >
                                <li>
                                  <a
                                    onClick={() => renameRequest(collection.id, request.id)}
                                    className="flex items-center gap-2"
                                  >
                                    <Edit className="w-4 h-4" />
                                    Rename
                                  </a>
                                </li>
                                <li>
                                  <a
                                    onClick={() => cloneRequest(collection.id, request.id)}
                                    className="flex items-center gap-2"
                                  >
                                    <Copy className="w-4 h-4" />
                                    Clone
                                  </a>
                                </li>
                                <li>
                                  <a
                                    onClick={() => runRequest(request)}
                                    className="flex items-center gap-2"
                                  >
                                    <Play className="w-4 h-4" />
                                    Run
                                  </a>
                                </li>
                                <li>
                                  <a
                                    onClick={() => generateCode(request)}
                                    className="flex items-center gap-2"
                                  >
                                    <Code className="w-4 h-4" />
                                    Generate Code
                                  </a>
                                </li>
                                <div className="divider my-1"></div>
                                <li>
                                  <a
                                    onClick={() => deleteRequest(collection.id, request.id)}
                                    className="flex items-center gap-2 text-red-600"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </a>
                                </li>
                              </ul>
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                ))
              ) : searchKeyword.trim() ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-2">
                    <Search className="w-8 h-8 mx-auto" />
                  </div>
                  <p className="text-sm text-gray-500">
                    未找到匹配 "{searchKeyword}" 的API请求
                  </p>
                </div>
              ) : collections.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">
                    还没有API集合，点击上方按钮创建吧
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* 第三行：设置和版本信息 */}
          <div className="border-t border-base-300 p-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-base-content/70">
                <div>版本 v1.0.0</div>
              </div>
              <button className="btn btn-ghost btn-sm btn-square">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* 创建 Collection 弹窗 */}
      {showCreateModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">新建 Collection</h3>

            <div className="form-control w-full mb-4">
              <label className="label">
                <span className="label-text">Collection 名称</span>
              </label>
              <input
                type="text"
                placeholder="请输入 Collection 名称"
                className="input input-bordered w-full"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
              />
            </div>

            <div className="form-control w-full mb-6">
              <label className="label">
                <span className="label-text">本地存放目录</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="请选择存放目录"
                  className="input input-bordered flex-1"
                  value={newCollectionPath}
                  onChange={(e) => setNewCollectionPath(e.target.value)}
                />
                <button className="btn btn-outline" onClick={selectDirectory}>
                  <FolderOpen className="w-4 h-4" />
                  选择
                </button>
              </div>
              <label className="label">
                <span className="label-text-alt text-gray-500">
                  将在该目录下创建 JSON 文件存储 API 配置
                </span>
              </label>
            </div>

            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewCollectionName("");
                  setNewCollectionPath("");
                }}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={addCollection}
                disabled={
                  !newCollectionName.trim() || !newCollectionPath.trim()
                }
              >
                创建
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => {
              setShowCreateModal(false);
              setNewCollectionName("");
              setNewCollectionPath("");
            }}
          ></div>
        </div>
      )}

      {/* New Request 弹窗 */}
      {showNewRequestModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <h3 className="font-bold text-lg mb-6">创建新请求</h3>

            {/* 请求名称 */}
            <div className="form-control w-full mb-4">
              <label className="label">
                <span className="label-text">请求名称</span>
              </label>
              <input
                type="text"
                placeholder="请输入请求名称"
                className="input input-bordered w-full"
                value={newRequestName}
                onChange={(e) => setNewRequestName(e.target.value)}
              />
            </div>

            {/* 请求类型选择 */}
            <div className="form-control w-full mb-4">
              <label className="label">
                <span className="label-text">请求类型</span>
              </label>
              <div className="tabs tabs-bordered">
                <button
                  className={`tab ${requestType === "http" ? "tab-active" : ""}`}
                  onClick={() => setRequestType("http")}
                >
                  HTTP
                </button>
                <button
                  className={`tab ${requestType === "curl" ? "tab-active" : ""}`}
                  onClick={() => setRequestType("curl")}
                >
                  cURL
                </button>
              </div>
            </div>

            {/* HTTP 模式 */}
            {requestType === "http" && (
              <div className="space-y-4">
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text">请求方法</span>
                  </label>
                  <select
                    className="select select-bordered w-full"
                    value={newRequestMethod}
                    onChange={(e) => setNewRequestMethod(e.target.value)}
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                    <option value="PATCH">PATCH</option>
                    <option value="HEAD">HEAD</option>
                    <option value="OPTIONS">OPTIONS</option>
                  </select>
                </div>
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text">请求URL</span>
                  </label>
                  <input
                    type="text"
                    placeholder="https://api.example.com/endpoint"
                    className="input input-bordered w-full"
                    value={newRequestUrl}
                    onChange={(e) => setNewRequestUrl(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* cURL 模式 */}
            {requestType === "curl" && (
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">cURL 命令</span>
                </label>
                <textarea
                  className="textarea textarea-bordered h-32"
                  placeholder="curl -X GET https://api.example.com/endpoint"
                  value={newRequestCurl}
                  onChange={(e) => setNewRequestCurl(e.target.value)}
                />
                <label className="label">
                  <span className="label-text-alt text-gray-500">
                    支持 -X, --request, -d, --data 等常用参数
                  </span>
                </label>
              </div>
            )}

            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setShowNewRequestModal(false);
                  clearNewRequestForm();
                }}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={createNewRequest}
                disabled={
                  !newRequestName.trim() ||
                  (requestType === "http" && !newRequestUrl.trim()) ||
                  (requestType === "curl" && !newRequestCurl.trim())
                }
              >
                创建请求
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => {
              setShowNewRequestModal(false);
              clearNewRequestForm();
            }}
          ></div>
        </div>
      )}
    </div>
  );
}

export default App;
